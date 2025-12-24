
import React, { useState } from 'react';

interface InputFormProps {
  onAnalyze: (appName: string, date: string) => void;
  isLoading: boolean;
}

const InputForm: React.FC<InputFormProps> = ({ onAnalyze, isLoading }) => {
  const [appLink, setAppLink] = useState('https://play.google.com/store/apps/details?id=com.swiggy.android');
  const [targetDate, setTargetDate] = useState('2025-12-26');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!appLink || !targetDate) return;
    
    // Extract a readable app name from the link
    const appName = appLink.includes('id=') ? appLink.split('id=')[1].split('.')[1] : 'Selected App';
    onAnalyze(appName, targetDate);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl">
      <h2 className="text-lg font-semibold mb-4 text-slate-200">Analysis Configuration</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-400 mb-1">Play Store URL</label>
          <input
            type="url"
            value={appLink}
            onChange={(e) => setAppLink(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2 text-slate-100 focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
            placeholder="https://play.google.com/store/apps/details?id=..."
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-400 mb-1">Target Analysis Date (T)</label>
          <input
            type="date"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2 text-slate-100 focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
            required
          />
        </div>
        <button
          type="submit"
          disabled={isLoading}
          className={`w-full py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2 ${
            isLoading 
              ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
              : 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-900/20'
          }`}
        >
          {isLoading ? (
            <>
              <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Agent Processing...
            </>
          ) : 'Run Agentic Analysis'}
        </button>
      </form>
    </div>
  );
};

export default InputForm;
