import React from 'react';

export const Avatar = ({ src, name, size = 'md', verified = false, className = '' }) => {
  const sizes = {
    xs: 'w-6 h-6 text-[10px]',
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-14 h-14 text-base',
    xl: 'w-20 h-20 text-xl',
  };

  const getInitials = (n) => {
    if (!n) return 'AI';
    const parts = n.split(' ');
    return parts.length >= 2 ? `${parts[0][0]}${parts[1][0]}` : n.slice(0, 2);
  };

  return (
    <div className={`relative inline-block shrink-0 ${className}`}>
      {src ? (
        <img
          src={src}
          alt={name || 'Avatar'}
          className={`${sizes[size]} rounded-full object-cover border-2 border-primary/20 shadow-sm`}
        />
      ) : (
        <div
          className={`${sizes[size]} rounded-full bg-surface-container-highest text-primary font-semibold flex items-center justify-center border-2 border-primary/20`}
        >
          {getInitials(name)}
        </div>
      )}
      {verified && (
        <div
          className="absolute -bottom-0.5 -right-0.5 bg-secondary text-surface text-[10px] p-0.5 rounded-full border border-surface shadow-sm"
          title="Verified Creator"
        >
          ✓
        </div>
      )}
    </div>
  );
};
