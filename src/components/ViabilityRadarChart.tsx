import React from 'react';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from 'recharts';
import { ViabilityBreakdown } from '../types';

interface ViabilityRadarChartProps {
  breakdown: ViabilityBreakdown;
  mode?: 'radar' | 'bars';
}

export const ViabilityRadarChart: React.FC<ViabilityRadarChartProps> = ({ breakdown, mode = 'radar' }) => {
  const chartData = [
    { subject: 'Problem Severity', score: breakdown.problemStrength, fullMark: 100 },
    { subject: 'Market Opportunity', score: breakdown.marketOpportunity, fullMark: 100 },
    { subject: 'Competitive Moat', score: breakdown.competitionLandscape, fullMark: 100 },
    { subject: 'Scalability', score: breakdown.scalability, fullMark: 100 },
    { subject: 'Monetization', score: breakdown.monetizationPotential, fullMark: 100 },
    { subject: 'Execution Ease', score: breakdown.executionEase, fullMark: 100 },
  ];

  const getColor = (val: number) => {
    if (val >= 80) return '#10B981';
    if (val >= 65) return '#06B6D4';
    if (val >= 50) return '#F59E0B';
    return '#F43F5E';
  };

  if (mode === 'bars') {
    return (
      <div className="w-full h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
            <XAxis type="number" domain={[0, 100]} stroke="#64748B" tick={{ fill: '#94A3B8', fontSize: 11 }} />
            <YAxis
              dataKey="subject"
              type="category"
              stroke="#64748B"
              tick={{ fill: '#E2E8F0', fontSize: 12, fontWeight: 500 }}
              width={130}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload;
                  return (
                    <div className="bg-slate-900 border border-slate-700 px-3 py-1.5 rounded-lg shadow-xl text-xs">
                      <span className="font-semibold text-slate-200">{data.subject}: </span>
                      <span className="font-mono text-indigo-400 font-bold">{data.score}/100</span>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Bar dataKey="score" radius={[0, 6, 6, 0]}>
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={getColor(entry.score)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    );
  }

  return (
    <div className="w-full h-72">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="75%" data={chartData}>
          <PolarGrid stroke="rgba(255, 255, 255, 0.1)" strokeDasharray="3 3" />
          <PolarAngleAxis
            dataKey="subject"
            stroke="#94A3B8"
            tick={{ fill: '#CBD5E1', fontSize: 11, fontWeight: 600 }}
          />
          <PolarRadiusAxis
            angle={30}
            domain={[0, 100]}
            stroke="rgba(255, 255, 255, 0.15)"
            tick={{ fill: '#64748B', fontSize: 9 }}
          />
          <Radar
            name="Viability Dimensions"
            dataKey="score"
            stroke="#6366F1"
            fill="#6366F1"
            fillOpacity={0.35}
            strokeWidth={2}
          />
          <Tooltip
            content={({ active, payload }) => {
              if (active && payload && payload.length) {
                const data = payload[0].payload;
                return (
                  <div className="bg-slate-900/90 backdrop-blur-md border border-indigo-500/30 px-3 py-2 rounded-lg shadow-2xl text-xs">
                    <div className="font-bold text-white mb-0.5">{data.subject}</div>
                    <div className="flex items-center gap-2">
                      <span className="text-slate-400">Score:</span>
                      <span className="font-mono font-bold text-indigo-300 text-sm">{data.score}/100</span>
                    </div>
                  </div>
                );
              }
              return null;
            }}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
};
