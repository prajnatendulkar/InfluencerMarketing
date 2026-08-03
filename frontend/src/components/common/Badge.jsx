import React from 'react';

export const Badge = ({ children, variant = 'primary', size = 'md', className = '' }) => {
  const variants = {
    primary: 'bg-primary/15 text-primary border border-primary/30',
    secondary: 'bg-secondary/15 text-secondary border border-secondary/30',
    tertiary: 'bg-tertiary/15 text-tertiary border border-tertiary/30',
    danger: 'bg-error/15 text-error border border-error/30',
    neutral: 'bg-surface-container-highest text-on-surface-variant border border-outline/20',
  };

  const sizes = {
    sm: 'px-2 py-0.5 text-[10px]',
    md: 'px-2.5 py-1 text-xs',
    lg: 'px-3 py-1.5 text-sm',
  };

  return (
    <span
      className={`inline-flex items-center font-mono font-medium rounded-full uppercase tracking-wider ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`}
    >
      {children}
    </span>
  );
};
