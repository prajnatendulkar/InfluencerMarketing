import React, { forwardRef } from 'react';

export const Select = forwardRef(
  ({ label, options = [], error, helperText, icon: Icon, className = '', containerClassName = '', ...props }, ref) => {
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
          <select
            ref={ref}
            className={`w-full px-3.5 py-2.5 text-sm rounded-lg input-etched appearance-none ${
              Icon ? 'pl-9' : ''
            } ${error ? 'border-error' : ''} ${className}`}
            {...props}
          >
            {options.map((opt, idx) => {
              if (opt.group && Array.isArray(opt.options)) {
                return (
                  <optgroup key={idx} label={opt.group} className="bg-surface-container-high text-primary font-bold">
                    {opt.options.map((subOpt) => (
                      <option key={subOpt.value} value={subOpt.value} className="bg-surface-container text-on-surface font-normal">
                        {subOpt.label}
                      </option>
                    ))}
                  </optgroup>
                );
              }

              return (
                <option key={opt.value || idx} value={opt.value} className="bg-surface-container-high text-on-surface">
                  {opt.label}
                </option>
              );
            })}
          </select>
          <div className="absolute right-3 pointer-events-none text-on-surface-variant">
            <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20">
              <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
            </svg>
          </div>
        </div>
        {error && <span className="text-xs text-error font-medium">{error}</span>}
        {helperText && !error && <span className="text-xs text-on-surface-variant">{helperText}</span>}
      </div>
    );
  }
);

Select.displayName = 'Select';
