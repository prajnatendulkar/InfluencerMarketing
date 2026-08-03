import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { Card } from './Card';

export const MetricCard = ({
  title,
  value,
  growth,
  isPositive = true,
  icon: Icon,
  subtitle,
  className = '',
}) => {
  return (
    <Card hoverEffect className={`relative overflow-hidden ${className}`}>
      <div className="flex items-start justify-between">
        <div>
          <span className="text-xs font-mono font-medium uppercase tracking-wider text-on-surface-variant">
            {title}
          </span>
          <div className="text-2xl lg:text-3xl font-bold font-sans text-on-surface mt-1.5">
            {value}
          </div>
        </div>
        {Icon && (
          <div className="p-2.5 rounded-xl bg-surface-container-high text-primary border border-primary/20 shrink-0">
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center gap-2">
        {growth && (
          <span
            className={`inline-flex items-center text-xs font-mono font-semibold px-2 py-0.5 rounded-full ${
              isPositive
                ? 'bg-tertiary/15 text-tertiary border border-tertiary/30'
                : 'bg-error/15 text-error border border-error/30'
            }`}
          >
            {isPositive ? (
              <TrendingUp className="w-3 h-3 mr-1 shrink-0" />
            ) : (
              <TrendingDown className="w-3 h-3 mr-1 shrink-0" />
            )}
            {growth}
          </span>
        )}
        {subtitle && <span className="text-xs text-on-surface-variant">{subtitle}</span>}
      </div>
    </Card>
  );
};
