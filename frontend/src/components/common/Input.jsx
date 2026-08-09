import React, { forwardRef, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export const Input = forwardRef(
  ({ label, error, helperText, icon: Icon, rightIcon: RightIcon, type = 'text', className = '', containerClassName = '', ...props }, ref) => {
    const isPasswordType = type === 'password';
    const [showPassword, setShowPassword] = useState(false);

    const inputType = isPasswordType ? (showPassword ? 'text' : 'password') : type;

    const togglePasswordVisibility = (e) => {
      e.preventDefault();
      e.stopPropagation();
      setShowPassword((prev) => !prev);
    };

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
            type={inputType}
            className={`w-full px-3.5 py-2.5 text-sm rounded-lg input-etched ${
              Icon ? 'pl-9' : ''
            } ${isPasswordType || RightIcon || props.rightElement ? 'pr-10' : ''} ${
              error ? 'border-error focus:border-error focus:ring-error/20' : ''
            } ${className}`}
            {...props}
          />
          {isPasswordType ? (
            <button
              type="button"
              tabIndex={-1}
              onClick={togglePasswordVisibility}
              className="absolute right-3 text-on-surface-variant hover:text-on-surface transition-colors p-1 rounded focus:outline-none"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          ) : (RightIcon || props.rightElement) ? (
            <div className="absolute right-3 text-on-surface-variant flex items-center">
              {props.rightElement ? (
                props.rightElement
              ) : (
                <RightIcon className="w-4 h-4" />
              )}
            </div>
          ) : null}
        </div>
        {error && <span className="text-xs text-error font-medium">{error}</span>}
        {helperText && !error && <span className="text-xs text-on-surface-variant">{helperText}</span>}
      </div>
    );
  }
);

Input.displayName = 'Input';
