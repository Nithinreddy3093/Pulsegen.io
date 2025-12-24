
export interface Review {
  id: string;
  text: string;
  rating: number;
  date: string;
}

export interface TopicMapping {
  canonicalTopic: string;
  variants: string[];
}

export interface DayData {
  date: string;
  counts: Record<string, number>;
}

export interface AgentLog {
  agentName: string;
  status: 'processing' | 'complete' | 'error';
  message: string;
  timestamp: number;
}

export interface AnalysisReport {
  targetDate: string;
  topics: string[];
  mappings: TopicMapping[];
  days: DayData[];
  insights: {
    criticalIssues: string[];
    newRequests: string[];
    positiveFeedback: string[];
  };
}

export enum AppStatus {
  IDLE = 'IDLE',
  RUNNING_AGENTS = 'RUNNING_AGENTS',
  COMPLETE = 'COMPLETE',
  ERROR = 'ERROR'
}
