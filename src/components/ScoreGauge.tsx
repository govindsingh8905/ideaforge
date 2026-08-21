import React from 'react';
import { motion } from 'motion/react';

interface ScoreGaugeProps {
  score: number; // 0 - 100
  size?: number;
  strokeWidth?: number;
  label?: string;
  verdict?: string;
  showDetails?: boolean;
}

export const ScoreGauge: React.FC<ScoreGaugeProps> = ({
  score,
  size = 180,
  strokeWidth = 14,
  label = 'Viability Score',
  verdict,
  showDetails = true,
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (Math.min(100, Math.max(0, score)) / 100) * circumference;

  const getColorConfig = (val: number) => {
    if (val >= 80) {
      return {
        color: '#10B981', // emerald
        gradientId: 'emerald-gradient',
        glow: 'rgba(16, 185, 129, 0.35)',
        badgeBg: 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300',
        textClass: 'text-emerald-400',
      };
    }
    if (val >= 65) {
      return {
        color: '#06B6D4', // cyan
        gradientId: 'cyan-gradient',
        glow: 'rgba(6, 182, 212, 0.35)',
        badgeBg: 'bg-cyan-500/15 border-cyan-500/30 text-cyan-300',
        textClass: 'text-cyan-400',
      };
    }
    if (val >= 50) {
      return {
        color: '#F59E0B', // amber
        gradientId: 'amber-gradient',
        glow: 'rgba(245, 158, 11, 0.35)',
        badgeBg: 'bg-amber-500/15 border-amber-500/30 text-amber-300',
        textClass: 'text-amber-400',
      };
    }
    return {
      color: '#F43F5E', // rose
      gradientId: 'rose-gradient',
      glow: 'rgba(244, 63, 94, 0.35)',
      badgeBg: 'bg-rose-500/15 border-rose-500/30 text-rose-300',
      textClass: 'text-rose-400',
    };
  };

  const config = getColorConfig(score);

  return (
    <div className="flex flex-col items-center justify-center relative p-2">
      <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="transform -rotate-90">
          <defs>
            <linearGradient id="score-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#6366F1" />
              <stop offset="50%" stopColor={config.color} />
              <stop offset="100%" stopColor={config.color} />
            </linearGradient>
            <filter id="gauge-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Background track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="rgba(255, 255, 255, 0.08)"
            strokeWidth={strokeWidth}
            fill="transparent"
          />

          {/* Animated score arc */}
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="url(#score-gradient)"
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
            strokeLinecap="round"
            fill="transparent"
            style={{ filter: `drop-shadow(0 0 8px ${config.glow})` }}
          />
        </svg>

        {/* Center score readout */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <motion.span
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className={`text-4xl font-extrabold tracking-tight font-mono ${config.textClass}`}
          >
            {score}
            <span className="text-xl font-normal text-slate-400">/100</span>
          </motion.span>
          <span className="text-xs uppercase tracking-wider text-slate-400 font-medium mt-0.5">
            {label}
          </span>
        </div>
      </div>

      {showDetails && verdict && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="mt-3 text-center"
        >
          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${config.badgeBg}`}>
            {verdict}
          </span>
        </motion.div>
      )}
    </div>
  );
};
