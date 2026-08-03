import React from 'react';

export const Skeleton = ({ variant = 'text', width, height, className = '' }) => {
  const base = 'animate-pulse bg-surface-container-highest/60 rounded-md';

  const variants = {
    text: 'h-4 w-full',
    avatar: 'w-10 h-10 rounded-full',
    card: 'h-32 w-full rounded-xl',
    button: 'h-10 w-28 rounded-lg',
  };

  return (
    <div
      className={`${base} ${variants[variant]} ${className}`}
      style={{ width, height }}
    />
  );
};

export const TableSkeleton = ({ rows = 5 }) => (
  <div className="flex flex-col gap-3 w-full p-4">
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="flex items-center gap-4 w-full">
        <Skeleton variant="avatar" />
        <div className="flex flex-col gap-2 flex-1">
          <Skeleton variant="text" width="40%" />
          <Skeleton variant="text" width="70%" />
        </div>
        <Skeleton variant="button" />
      </div>
    ))}
  </div>
);
