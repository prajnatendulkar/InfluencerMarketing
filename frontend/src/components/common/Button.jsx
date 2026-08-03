import React from 'react';
import { Loader2 } from 'lucide-react';

export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  isDisabled = false,
  icon: Icon = null,
  className = '',
  onClick,
  type = 'button',
  ...props
}) => {
  const baseStyles = 'inline-flex items-center justify-center font-medium rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary/50 disabled:opacity-50 disabled:cursor-not-allowed select-none';

  const variants = {
    primary: 'bg-primary text-primary-on hover:bg-primary/90 shadow-glow-primary active:scale-[0.98]',
    secondary: 'bg-surface-container-high text-secondary border border-secondary/30 hover:bg-secondary/10 hover:border-secondary shadow-sm active:scale-[0.98]',
    outline: 'border border-outline/30 text-on-surface hover:bg-surface-container-high hover:border-outline active:scale-[0.98]',
    ghost: 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high active:scale-[0.98]',
    danger: 'bg-error text-error-on hover:bg-error/90 active:scale-[0.98]',
    tertiary: 'bg-tertiary text-tertiary-on hover:bg-tertiary/90 active:scale-[0.98]',
    glass: 'bg-surface-container/60 backdrop-blur-md border border-outline/20 text-on-surface hover:bg-surface-container-high hover:border-primary/40 active:scale-[0.98]',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs gap-1.5',
    md: 'px-4 py-2 text-sm gap-2',
    lg: 'px-6 py-3 text-base gap-2.5',
  };

  return (
    <button
      type={type}
      disabled={isDisabled || isLoading}
      onClick={onClick}
      className={`${baseStyles} ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="w-4 h-4 animate-spin shrink-0" />
      ) : Icon ? (
        <Icon className="w-4 h-4 shrink-0" />
      ) : null}
      <span>{children}</span>
    </button>
  );
};
