import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Sparkles, CheckCircle2, Loader2, ArrowRight } from 'lucide-react';
import { Button } from '../components/common/Button';

export const AIProcessingScreen = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const campaignData = location.state?.campaign;

  const [progress, setProgress] = useState(15);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  const steps = [
    'Scanning 50,000+ creator profiles across Instagram, YouTube & TikTok...',
    'Auditing audience authenticity indices & bot velocity thresholds...',
    'Calculating historical campaign CPMs and CPE efficiency metrics...',
    'Synthesizing neural match scores & forecasting ROI multiplier...',
    'Creator recommendations & campaign shortlist finalized!',
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          return 100;
        }
        const next = prev + 20;
        if (next >= 40 && currentStepIndex === 0) setCurrentStepIndex(1);
        if (next >= 65 && currentStepIndex === 1) setCurrentStepIndex(2);
        if (next >= 85 && currentStepIndex === 2) setCurrentStepIndex(3);
        if (next >= 100 && currentStepIndex === 3) setCurrentStepIndex(4);
        return next;
      });
    }, 1200);

    return () => clearInterval(timer);
  }, [currentStepIndex]);

  return (
    <div className="min-h-[75vh] flex flex-col items-center justify-center text-center p-6 space-y-8">
      {/* Central Glowing AI Orb Ring */}
      <div className="relative flex items-center justify-center">
        {/* Outer glowing pulsing ring */}
        <div className="w-48 h-48 sm:w-64 sm:h-64 rounded-full border-2 border-primary/30 animate-ping absolute pointer-events-none" />
        <div className="w-40 h-40 sm:w-56 sm:h-56 rounded-full border border-secondary/40 animate-pulse absolute pointer-events-none" />
        
        {/* Inner Orb Container */}
        <div className="w-32 h-32 sm:w-44 sm:h-44 rounded-full bg-gradient-to-tr from-primary/30 via-secondary/20 to-tertiary/30 backdrop-blur-2xl border border-white/20 shadow-glow-primary flex flex-col items-center justify-center relative z-10 p-4">
          <Sparkles className="w-10 h-10 text-primary animate-bounce mb-1" />
          <span className="text-xl sm:text-2xl font-mono font-extrabold text-on-surface">
            {progress}%
          </span>
          <span className="text-[10px] font-mono text-secondary uppercase tracking-widest">
            Processing
          </span>
        </div>
      </div>

      {/* Main Title */}
      <div className="max-w-xl space-y-2">
        <h2 className="text-2xl sm:text-3xl font-bold text-on-surface">
          Lumina Neural Engine Active
        </h2>
        <p className="text-xs sm:text-sm text-on-surface-variant font-mono">
          Matching creators for campaign: <span className="text-primary font-semibold">{campaignData?.name || 'Q4 Lumina AI Launch'}</span>
        </p>
      </div>

      {/* Progress Bar Container */}
      <div className="w-full max-w-md bg-surface-container-high rounded-full h-3 p-0.5 border border-outline/20">
        <div
          className="bg-primary-gradient h-full rounded-full transition-all duration-500 shadow-glow-primary"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Real-Time Processing Step List */}
      <div className="w-full max-w-lg bg-surface-container/60 border border-outline/20 rounded-2xl p-5 shadow-glass text-left space-y-3 font-mono text-xs">
        {steps.map((text, idx) => {
          const isDone = idx < currentStepIndex || progress === 100;
          const isCurrent = idx === currentStepIndex && progress < 100;
          return (
            <div
              key={text}
              className={`flex items-center gap-3 transition-opacity duration-300 ${
                isDone
                  ? 'text-tertiary font-semibold'
                  : isCurrent
                  ? 'text-primary font-bold animate-pulse'
                  : 'text-on-surface-variant/40'
              }`}
            >
              {isDone ? (
                <CheckCircle2 className="w-4 h-4 text-tertiary shrink-0" />
              ) : isCurrent ? (
                <Loader2 className="w-4 h-4 text-primary animate-spin shrink-0" />
              ) : (
                <div className="w-4 h-4 rounded-full border border-outline/30 shrink-0" />
              )}
              <span>{text}</span>
            </div>
          );
        })}
      </div>

      {/* Action Button on Complete */}
      {progress === 100 && (
        <div className="animate-in fade-in zoom-in-95 pt-4">
          <Button
            variant="primary"
            size="lg"
            icon={ArrowRight}
            onClick={() => navigate('/recommendations')}
            className="shadow-glow-primary"
          >
            View Matched Creators
          </Button>
        </div>
      )}
    </div>
  );
};
