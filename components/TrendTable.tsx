
import React from 'react';
import { AnalysisReport } from '../types';

interface TrendTableProps {
  report: AnalysisReport;
}

const TrendTable: React.FC<TrendTableProps> = ({ report }) => {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/50">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-slate-900">
            <th className="px-4 py-3 text-sm font-semibold text-slate-300 border-b border-slate-800 sticky left-0 bg-slate-900 z-10 min-w-[200px]">
              Topic
            </th>
            {report.days.map((day) => (
              <th key={day.date} className="px-4 py-3 text-xs font-medium text-slate-400 border-b border-slate-800 min-w-[80px] text-center">
                {new Date(day.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {report.topics.map((topic) => (
            <tr key={topic} className="hover:bg-slate-800/50 transition-colors">
              <td className="px-4 py-3 text-sm font-medium text-slate-200 border-b border-slate-800 sticky left-0 bg-slate-900/90 backdrop-blur-sm z-10">
                {topic}
              </td>
              {report.days.map((day) => (
                <td key={day.date} className="px-4 py-3 text-sm text-slate-400 border-b border-slate-800 text-center">
                  <span className={`px-2 py-0.5 rounded ${day.counts[topic] > 5 ? 'bg-blue-900/30 text-blue-400' : ''}`}>
                    {day.counts[topic]}
                  </span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default TrendTable;
