import React from 'react';
import { SearchX } from 'lucide-react';
import { Button } from './Button';

export const EmptyState = ({
  icon: Icon = SearchX,
  title = 'No records found',
  description = 'Try adjusting your filters or search terms to find what you are looking for.',
  actionLabel,
  onAction,
  className = '',
}) => {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center p-8 lg:p-12 rounded-xl border border-dashed border-outline/30 bg-surface-container-low/40 ${className}`}
    >
      <div className="p-4 rounded-full bg-surface-container-high text-on-surface-variant mb-4">
        <Icon className="w-8 h-8 stroke-1" />
      </div>
      <h4 className="text-base font-semibold text-on-surface">{title}</h4>
      <p className="text-sm text-on-surface-variant max-w-sm mt-1 mb-6">{description}</p>
      {actionLabel && onAction && (
        <Button variant="secondary" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
};
