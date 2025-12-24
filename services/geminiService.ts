
import { GoogleGenAI, Type } from "@google/genai";
import { Review, AnalysisReport, DayData, TopicMapping } from "../types";
import { SEED_TOPICS } from "../constants";

// Correctly initialize GoogleGenAI with the API key from environment variables
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export class GeminiAgent {
  // Use gemini-3-pro-preview for complex reasoning tasks like topic extraction and consolidation
  private model = 'gemini-3-pro-preview';

  async generateMockReviews(appName: string, targetDate: string): Promise<Review[]> {
    const response = await ai.models.generateContent({
      model: this.model,
      contents: `Generate 100 realistic Google Play Store reviews for "${appName}" over a 30-day window ending on ${targetDate}. 
      CRITICAL: Ensure reviews are spread across 30 different days. 
      Include varied feedback like:
      - "delivery guy was rude", "driver impolite", "delivery partner behavior bad" (all meaning the same)
      - "food cold", "stale burger", "rotten items"
      - "maps not loading", "gps showing wrong path"
      - "add dark mode", "need dark theme support"
      Return as a JSON array of objects with id, text, rating, and date (YYYY-MM-DD).`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              text: { type: Type.STRING },
              rating: { type: Type.NUMBER },
              date: { type: Type.STRING }
            },
            required: ["id", "text", "rating", "date"]
          }
        }
      }
    });
    // Use .text property directly to extract string output
    return JSON.parse(response.text || '[]');
  }

  /**
   * AGENT 1: Topic Extraction Agent (High Recall)
   * Goal: Exhaustively identify all possible issues, complaints, requests, and feedback topics.
   * Recall > precision. Redundancy is allowed here.
   */
  private async runExtractionAgent(reviews: Review[]): Promise<string[]> {
    const response = await ai.models.generateContent({
      model: this.model,
      contents: `You are an AI agent helping analyze app store reviews for product teams.

Task:
Given a list of user reviews from a mobile app, extract ALL distinct topics related to:
- Issues / complaints
- Feature requests
- Negative or positive feedback
- UX, performance, delivery, pricing, reliability concerns

Instructions:
1. Be exhaustive — prioritize HIGH RECALL over precision.
2. Extract short, clear noun phrases (3–6 words).
3. Do NOT merge or normalize topics.
4. Redundant or similar topics are allowed at this stage.
5. Ignore greetings or non-informative text.
6. Do NOT invent topics not present in reviews.

Output format:
Return a JSON array of strings only.

Example output:
[
  "delivery partner rude",
  "food arrived cold",
  "app crashes frequently",
  "late delivery",
  "gps not working",
  "instamart delivery slow"
]

Reviews:
${reviews.map(r => r.text).join("\n---\n")}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
      }
    });
    // Extract text from GenerateContentResponse
    return JSON.parse(response.text || '[]');
  }

  /**
   * AGENT 2: Topic Consolidation Agent (Deduplication)
   * Goal: Map messy variants to Canonical Topics using a Registry approach.
   */
  private async runConsolidationAgent(rawTopics: string[]): Promise<TopicMapping[]> {
    const response = await ai.models.generateContent({
      model: this.model,
      contents: `[Topic Consolidation Agent]
      You are an expert taxonomy specialist. Group these raw topics into "Canonical Topics".
      Merge similar meanings (e.g., "delivery guy rude" and "impolite driver" -> "Delivery partner rude").
      Seed Topics for reference: ${SEED_TOPICS.join(", ")}.
      
      Raw Topics:
      ${rawTopics.join(", ")}
      
      Output a list of objects containing the 'canonicalTopic' name and an array of 'variants' mapped to it.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              canonicalTopic: { type: Type.STRING },
              variants: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["canonicalTopic", "variants"]
          }
        }
      }
    });
    // Extract text from GenerateContentResponse
    return JSON.parse(response.text || '[]');
  }

  /**
   * AGENT 3: Classification & Aggregation Agent
   */
  async analyzeTrends(reviews: Review[], targetDate: string, onUpdate: (log: string) => void): Promise<AnalysisReport> {
    onUpdate("Starting High-Recall Extraction Agent...");
    const rawTopics = await this.runExtractionAgent(reviews);
    
    onUpdate(`Extracted ${rawTopics.length} raw observations. Starting Consolidation Agent...`);
    const mappings = await this.runConsolidationAgent(rawTopics);
    const canonicalTopics = mappings.map(m => m.canonicalTopic);
    
    onUpdate(`Unified taxonomy into ${canonicalTopics.length} canonical topics. Mapping individual reviews...`);
    
    // Batch process classification to handle scale
    const classificationResponse = await ai.models.generateContent({
      model: this.model,
      contents: `Map each review to one of these Canonical Topics: ${canonicalTopics.join(", ")}. 
      If none fit, use "Other".
      Reviews:
      ${reviews.map(r => `[ID: ${r.id}] ${r.text}`).join("\n")}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              topic: { type: Type.STRING }
            },
            required: ["id", "topic"]
          }
        }
      }
    });
    const reviewMappings: { id: string, topic: string }[] = JSON.parse(classificationResponse.text || '[]');

    onUpdate("Aggregating daily batches for T-30 trend analysis...");
    const days: DayData[] = [];
    const tDate = new Date(targetDate);
    
    for (let i = 0; i <= 30; i++) {
      const d = new Date(tDate);
      d.setDate(d.getDate() - (30 - i));
      const dateStr = d.toISOString().split('T')[0];
      
      const counts: Record<string, number> = {};
      canonicalTopics.forEach(t => counts[t] = 0);
      
      reviews.filter(r => r.date === dateStr).forEach(r => {
        const m = reviewMappings.find(map => map.id === r.id);
        if (m && counts[m.topic] !== undefined) {
          counts[m.topic]++;
        }
      });
      
      days.push({ date: dateStr, counts });
    }

    onUpdate("Generating final report insights...");
    const insightsResponse = await ai.models.generateContent({
      model: this.model,
      contents: `Based on the trend data and reviews, summarize:
      1. 3 Top Critical Issues
      2. 3 Evolving Feature Requests
      3. 3 Positive Feedback points.
      Data: ${reviews.slice(0, 30).map(r => r.text).join("; ")}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            criticalIssues: { type: Type.ARRAY, items: { type: Type.STRING } },
            newRequests: { type: Type.ARRAY, items: { type: Type.STRING } },
            positiveFeedback: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["criticalIssues", "newRequests", "positiveFeedback"]
        }
      }
    });

    return {
      targetDate,
      topics: canonicalTopics,
      mappings,
      days,
      insights: JSON.parse(insightsResponse.text || '{}')
    };
  }
}
