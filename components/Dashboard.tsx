
import React, { useEffect, useState } from 'react';
import { AnalysisReport } from '../types';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import TrendTable from './TrendTable';
import { COLORS } from '../constants';

interface DashboardProps {
  report: AnalysisReport;
}

const Dashboard: React.FC<DashboardProps> = ({ report }) => {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const chartData = report.days.map(day => ({
    name: new Date(day.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    ...day.counts
  }));

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-20">
      {/* 1. Architecture Overview */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <h2 className="text-xl font-bold mb-4 text-white flex items-center gap-2">
          <svg className="w-5 h-5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
          </svg>
          Agentic AI Pipeline
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-center">
          <div className="p-4 bg-slate-950 rounded-xl border border-slate-800">
            <div className="text-blue-500 font-bold mb-1">Extractor</div>
            <p className="text-xs text-slate-400">High-recall review scraping & topic identification</p>
          </div>
          <div className="p-4 bg-slate-950 rounded-xl border border-slate-800">
            <div className="text-emerald-500 font-bold mb-1">Consolidator</div>
            <p className="text-xs text-slate-400">Deduplication & Canonical Mapping</p>
          </div>
          <div className="p-4 bg-slate-950 rounded-xl border border-slate-800">
            <div className="text-amber-500 font-bold mb-1">Classifier</div>
            <p className="text-xs text-slate-400">Review-to-Topic multi-label mapping</p>
          </div>
          <div className="p-4 bg-slate-950 rounded-xl border border-slate-800">
            <div className="text-purple-500 font-bold mb-1">Aggregator</div>
            <p className="text-xs text-slate-400">Rolling window frequency computation</p>
          </div>
        </div>
      </section>

      {/* 2. Top Level Insights */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 hover:bg-slate-900 transition-colors">
          <h3 className="text-red-400 text-sm font-bold uppercase tracking-wider mb-4">Critical Issues</h3>
          <ul className="space-y-3">
            {report.insights.criticalIssues.map((issue, idx) => (
              <li key={idx} className="text-slate-300 text-sm leading-relaxed flex gap-2">
                <span className="text-slate-600 font-mono">{idx + 1}.</span> {issue}
              </li>
            ))}
          </ul>
        </div>
        <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 hover:bg-slate-900 transition-colors">
          <h3 className="text-blue-400 text-sm font-bold uppercase tracking-wider mb-4">Evolving Requests</h3>
          <ul className="space-y-3">
            {report.insights.newRequests.map((req, idx) => (
              <li key={idx} className="text-slate-300 text-sm leading-relaxed flex gap-2">
                <span className="text-slate-600 font-mono">{idx + 1}.</span> {req}
              </li>
            ))}
          </ul>
        </div>
        <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 hover:bg-slate-900 transition-colors">
          <h3 className="text-emerald-400 text-sm font-bold uppercase tracking-wider mb-4">User Sentiment</h3>
          <ul className="space-y-3">
            {report.insights.positiveFeedback.map((fb, idx) => (
              <li key={idx} className="text-slate-300 text-sm leading-relaxed flex gap-2">
                <span className="text-slate-600 font-mono">{idx + 1}.</span> {fb}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 3. Visual Trend Chart */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <h2 className="text-lg font-bold mb-6 text-slate-100 flex items-center justify-between">
          Topic Trajectory (T-30 Window)
          <span className="text-xs px-2 py-1 bg-blue-950 text-blue-400 rounded">Agentic Aggregation</span>
        </h2>
        {/* Fix: Ensured the container is measurable and only render chart when mounted */}
        <div className="h-[400px] w-full relative min-h-[400px] min-w-0" style={{ minWidth: 0 }}>
          {isMounted && (
            <ResponsiveContainer width="100%" height={400}>
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  {report.topics.map((topic, idx) => (
                    <linearGradient key={`gradient-${idx}`} id={`color-${idx}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={COLORS[idx % COLORS.length]} stopOpacity={0.3}/>
                      <stop offset="95%" stopColor={COLORS[idx % COLORS.length]} stopOpacity={0}/>
                    </linearGradient>
                  ))}
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="name" stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} interval={5} />
                <YAxis stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px' }}
                  itemStyle={{ fontSize: '12px' }}
                />
                <Legend verticalAlign="top" height={36} iconType="circle" />
                {report.topics.slice(0, 6).map((topic, idx) => (
                  <Area 
                    key={topic} 
                    type="monotone" 
                    dataKey={topic} 
                    stroke={COLORS[idx % COLORS.length]} 
                    fillOpacity={1} 
                    fill={`url(#color-${idx})`} 
                    strokeWidth={2} 
                    isAnimationActive={false} 
                  />
                ))}
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </section>

      {/* 4. Taxonomy / Registry Showcase */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
        <h2 className="text-lg font-bold mb-4 text-white">Canonical Topic Registry</h2>
        <p className="text-sm text-slate-400 mb-6 italic">Demonstrating Agent-led deduplication (Consolidation Agent results).</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {report.mappings.slice(0, 6).map((m, i) => (
            <div key={i} className="p-4 bg-slate-950 rounded-xl border border-slate-800 flex flex-col gap-2">
              <div className="text-sm font-bold text-blue-400 flex items-center justify-between">
                {m.canonicalTopic}
                <span className="text-[10px] bg-blue-900/40 px-1.5 py-0.5 rounded text-blue-300">CANONICAL</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {m.variants.map((v, vi) => (
                  <span key={vi} className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full border border-slate-700">
                    {v}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. The Assignment Required Table */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-slate-100 px-2 border-l-4 border-blue-600">Final Trend Report</h2>
        <TrendTable report={report} />
      </section>
    </div>
  );
};

export default Dashboard;
