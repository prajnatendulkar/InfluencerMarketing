import React from 'react';

export const Card = ({ children, className = '', hoverEffect = false, ...props }) => {
  return (
    <div
      className={`bg-surface-container/70 border border-outline/20 rounded-xl p-5 shadow-sm ${
        hoverEffect ? 'hover:border-primary/40 hover:shadow-glow-primary transition-all duration-300 hover:-translate-y-0.5' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export const GlassCard = ({ children, className = '', glow = false, ...props }) => {
  return (
    <div
      className={`glass-card rounded-xl p-5 relative overflow-hidden ${
        glow ? 'border-primary/30 shadow-glow-primary' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
