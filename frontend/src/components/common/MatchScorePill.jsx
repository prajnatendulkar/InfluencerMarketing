import React from 'react';
import { Sparkles } from 'lucide-react';

export const MatchScorePill = ({ score = 95, size = 'md', className = '' }) => {
  let color = 'bg-tertiary/15 text-tertiary border-tertiary/40';
  if (score < 80) color = 'bg-primary/15 text-primary border-primary/40';
  if (score < 60) color = 'bg-error/15 text-error border-error/40';

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs gap-1',
    md: 'px-2.5 py-1 text-sm gap-1.5',
    lg: 'px-3.5 py-1.5 text-base gap-2',
  };

  return (
    <div
      className={`inline-flex items-center font-mono font-semibold rounded-full border shadow-sm ${color} ${sizeClasses[size]} ${className}`}
    >
      <Sparkles className="w-3.5 h-3.5 animate-pulse shrink-0" />
      <span>{score}% MATCH</span>
    </div>
  );
};
