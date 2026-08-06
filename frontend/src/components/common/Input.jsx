import React, { forwardRef } from 'react';

export const Input = forwardRef(
  ({ label, error, helperText, icon: Icon, rightIcon: RightIcon, className = '', containerClassName = '', ...props }, ref) => {
    return (
      <div className={`flex flex-col gap-1.5 w-full ${containerClassName}`}>
        {label && (
          <label className="text-xs font-mono font-medium uppercase tracking-wider text-on-surface-variant">
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {Icon && (
            <div className="absolute left-3 text-on-surface-variant pointer-events-none">
              <Icon className="w-4 h-4" />
            </div>
          )}
          <input
            ref={ref}
            className={`w-full px-3.5 py-2.5 text-sm rounded-lg input-etched ${
              Icon ? 'pl-9' : ''
            } ${RightIcon || props.rightElement ? 'pr-10' : ''} ${
              error ? 'border-error focus:border-error focus:ring-error/20' : ''
            } ${className}`}
            {...props}
          />
          {(RightIcon || props.rightElement) && (
            <div className="absolute right-3 text-on-surface-variant flex items-center">
              {props.rightElement ? (
                props.rightElement
              ) : (
                <RightIcon className="w-4 h-4" />
              )}
            </div>
          )}
        </div>
        {error && <span className="text-xs text-error font-medium">{error}</span>}
        {helperText && !error && <span className="text-xs text-on-surface-variant">{helperText}</span>}
      </div>
    );
  }
);

Input.displayName = 'Input';
