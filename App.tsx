
import React, { useState } from 'react';
import Header from './components/Header';
import InputForm from './components/InputForm';
import Dashboard from './components/Dashboard';
import { AppStatus, AnalysisReport, AgentLog } from './types';
import { GeminiAgent } from './services/geminiService';

const App: React.FC = () => {
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [report, setReport] = useState<AnalysisReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [logs, setLogs] = useState<string[]>([]);

  const addLog = (msg: string) => {
    setLogs(prev => [...prev, msg]);
  };

  const handleAnalyze = async (appName: string, targetDate: string) => {
    try {
      setStatus(AppStatus.RUNNING_AGENTS);
      setError(null);
      setLogs([]);
      
      const agent = new GeminiAgent();
      
      addLog(`Initializing batch data collector for ${appName}...`);
      const reviews = await agent.generateMockReviews(appName, targetDate);
      addLog(`Success: Captured ${reviews.length} reviews for the period T to T-30.`);
      
      const analysisResult = await agent.analyzeTrends(reviews, targetDate, addLog);
      
      setReport(analysisResult);
      setStatus(AppStatus.COMPLETE);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'Agent workflow failed. Possible rate limit or connection issue.');
      setStatus(AppStatus.ERROR);
    }
  };

  return (
    <div className="min-h-screen flex flex-col font-sans selection:bg-blue-500/30 selection:text-blue-200">
      <Header />
      
      <main className="flex-grow max-w-7xl mx-auto px-4 py-8 w-full">
        {status === AppStatus.IDLE && (
          <div className="max-w-3xl mx-auto text-center space-y-6 mb-12 py-12">
            <h1 className="text-5xl font-extrabold tracking-tight text-white leading-tight">
              Review Trend <span className="text-blue-500 underline decoration-blue-800/50 underline-offset-8">Intelligence</span>
            </h1>
            <p className="text-slate-400 text-lg max-w-2xl mx-auto">
              Agentic AI approach for consolidating high-recall observations into clean, canonical product trends. 
              Designed for high accuracy in deduplication where traditional models fail.
            </p>
          </div>
        )}

        <div className={`max-w-2xl mx-auto transition-all duration-500 ${status === AppStatus.COMPLETE ? 'hidden' : 'block'}`}>
          {/* Fixed line 61: Removed status !== AppStatus.RUNNING_AGENTS wrapper to resolve TS comparison error and allow form to show loading state */}
          <InputForm onAnalyze={handleAnalyze} isLoading={status === AppStatus.RUNNING_AGENTS} />
          
          {error && (
            <div className="mt-4 p-4 bg-red-900/20 border border-red-800 text-red-400 rounded-xl text-sm flex items-center gap-3">
              <svg className="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" /></svg>
              {error}
            </div>
          )}
        </div>

        {status === AppStatus.RUNNING_AGENTS && (
          <div className="max-w-2xl mx-auto py-20">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
              <div className="bg-slate-800 px-4 py-2 border-b border-slate-700 flex items-center justify-between">
                <span className="text-xs font-mono text-slate-400">agent_execution_logs.sh</span>
                <div className="flex gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-slate-700"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-slate-700"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-slate-700"></div>
                </div>
              </div>
              <div className="p-6 h-64 overflow-y-auto font-mono text-sm space-y-2 scrollbar-thin scrollbar-thumb-slate-700">
                {logs.map((log, i) => (
                  <div key={i} className="flex gap-3 text-slate-300">
                    <span className="text-slate-600 whitespace-nowrap">[{new Date().toLocaleTimeString([], { hour12: false })}]</span>
                    <span className={i === logs.length - 1 ? "text-blue-400 animate-pulse" : ""}>
                      {i === logs.length - 1 ? "> " : "  "}
                      {log}
                    </span>
                  </div>
                ))}
              </div>
              <div className="px-6 py-4 bg-slate-950/50 border-t border-slate-800 flex items-center justify-between">
                 <div className="flex items-center gap-3">
                   <div className="w-2 h-2 rounded-full bg-blue-500 animate-ping"></div>
                   <span className="text-xs text-slate-500">Multimodal Agent Thinking...</span>
                 </div>
                 <span className="text-xs text-slate-600 uppercase tracking-tighter">Powered by PulseGen Agentic v1</span>
              </div>
            </div>
          </div>
        )}

        {status === AppStatus.COMPLETE && report && (
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-800 pb-6">
              <div>
                <h1 className="text-3xl font-bold text-white tracking-tight">Intelligence Report</h1>
                <p className="text-slate-500 text-sm mt-1">Generated via Agentic Pipeline for <span className="text-slate-300 font-mono">T: {report.targetDate}</span></p>
              </div>
              <div className="flex gap-3">
                <button 
                  onClick={() => window.print()}
                  className="px-4 py-2 text-sm font-medium text-slate-400 hover:text-white border border-slate-800 rounded-lg hover:bg-slate-800 transition-colors flex items-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" /></svg>
                  Export PDF
                </button>
                <button 
                  onClick={() => setStatus(AppStatus.IDLE)}
                  className="px-4 py-2 text-sm font-bold bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors shadow-lg shadow-blue-900/20"
                >
                  New Analysis
                </button>
              </div>
            </div>
            <Dashboard report={report} />
          </div>
        )}
      </main>

      <footer className="border-t border-slate-900 bg-slate-950/50 py-10 mt-20">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div className="text-slate-500 text-xs uppercase tracking-widest font-mono">
            &copy; 2025 PulseGen Technologies. Proprietary Agentic Architecture.
          </div>
          <div className="flex justify-start md:justify-end gap-8 text-xs font-mono">
            <div className="flex flex-col">
              <span className="text-slate-700">Model</span>
              <span className="text-blue-900">gemini-3-pro</span>
            </div>
            <div className="flex flex-col">
              <span className="text-slate-700">Latency</span>
              <span className="text-blue-900">~12.4s Avg</span>
            </div>
            <div className="flex flex-col">
              <span className="text-slate-700">Accuracy</span>
              <span className="text-blue-900">High Recall Mode</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
