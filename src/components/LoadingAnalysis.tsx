import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, CheckCircle2, Loader2, Compass, ShieldCheck, Target, TrendingUp, Layers } from 'lucide-react';

interface LoadingAnalysisProps {
  idea: string;
}

const STEPS = [
  { id: 1, text: 'Understanding your idea & extracting core mechanics...', icon: Sparkles, duration: 2500 },
  { id: 2, text: 'Identifying the core problem & scoring market severity...', icon: Target, duration: 3200 },
  { id: 3, text: 'Analyzing market potential, TAM/SAM/SOM & growth tailwinds...', icon: TrendingUp, duration: 3500 },
  { id: 4, text: 'Evaluating competition, vulnerabilities & defensible moats...', icon: ShieldCheck, duration: 3200 },
  { id: 5, text: 'Building your phased MVP roadmap & monetization strategy...', icon: Layers, duration: 3000 },
  { id: 6, text: 'Synthesizing final startup viability index & recommendations...', icon: Compass, duration: 2500 },
];

export const LoadingAnalysis: React.FC<LoadingAnalysisProps> = ({ idea }) => {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [progress, setProgress] = useState(10);

  useEffect(() => {
    const stepInterval = setInterval(() => {
      setCurrentStepIndex((prev) => {
        if (prev < STEPS.length - 1) {
          return prev + 1;
        }
        return prev;
      });
    }, 2800);

    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev < 92) {
          const increment = Math.floor(Math.random() * 6) + 2;
          return Math.min(92, prev + increment);
        }
        return prev;
      });
    }, 600);

    return () => {
      clearInterval(stepInterval);
      clearInterval(progressInterval);
    };
  }, []);

  const currentStep = STEPS[currentStepIndex];
  const StepIcon = currentStep.icon;

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-xl w-full glass-panel-glow rounded-2xl p-8 text-center relative overflow-hidden"
      >
        {/* Ambient background glowing orbs */}
        <div className="absolute -top-24 -left-24 w-48 h-48 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-purple-500/20 rounded-full blur-3xl pointer-events-none" />

        {/* Central Pulse Radar Visual */}
        <div className="relative w-28 h-28 mx-auto mb-6 flex items-center justify-center">
          {/* Animated concentric pulse rings */}
          <motion.div
            animate={{ scale: [1, 1.4, 1.8], opacity: [0.6, 0.3, 0] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeOut' }}
            className="absolute inset-0 rounded-full border border-indigo-500/40"
          />
          <motion.div
            animate={{ scale: [1, 1.3, 1.6], opacity: [0.8, 0.4, 0] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeOut', delay: 0.8 }}
            className="absolute inset-0 rounded-full border border-purple-500/40"
          />

          <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/30 relative z-10">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
            >
              <StepIcon className="w-9 h-9 text-white" />
            </motion.div>
          </div>
        </div>

        {/* Dynamic Title */}
        <h2 className="text-2xl font-bold text-white mb-2 tracking-tight">
          IdeaForge AI is Validating Your Startup
        </h2>
        <p className="text-sm text-slate-400 max-w-md mx-auto mb-6 line-clamp-2 italic">
          "{idea}"
        </p>

        {/* Animated Progress Bar */}
        <div className="w-full bg-slate-800/80 rounded-full h-2.5 mb-6 overflow-hidden border border-slate-700/50 p-0.5">
          <motion.div
            className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-400 rounded-full"
            initial={{ width: '10%' }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
          />
        </div>

        {/* Step Checklist */}
        <div className="space-y-2.5 text-left max-w-md mx-auto mb-6 bg-slate-900/60 p-4 rounded-xl border border-slate-800">
          {STEPS.map((step, idx) => {
            const isCompleted = idx < currentStepIndex;
            const isCurrent = idx === currentStepIndex;
            const isPending = idx > currentStepIndex;

            return (
              <motion.div
                key={step.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                className={`flex items-center gap-3 text-xs md:text-sm transition-all duration-300 ${
                  isCurrent
                    ? 'text-indigo-300 font-semibold bg-indigo-950/40 p-2 rounded-lg border border-indigo-500/30'
                    : isCompleted
                    ? 'text-emerald-400 font-medium'
                    : 'text-slate-500 opacity-60'
                }`}
              >
                {isCompleted ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                ) : isCurrent ? (
                  <Loader2 className="w-4 h-4 text-indigo-400 animate-spin shrink-0" />
                ) : (
                  <div className="w-4 h-4 rounded-full border border-slate-600 shrink-0 flex items-center justify-center text-[9px]">
                    {idx + 1}
                  </div>
                )}
                <span className="truncate">{step.text}</span>
              </motion.div>
            );
          })}
        </div>

        {/* Rotating VC Pro-tip */}
        <div className="text-xs text-slate-400 bg-slate-800/40 py-2.5 px-4 rounded-lg border border-slate-800 flex items-center justify-center gap-2">
          <Sparkles className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
          <span>
            Evaluating against 10,000+ venture patterns, TAM models, and unit economics...
          </span>
        </div>
      </motion.div>
    </div>
  );
};
