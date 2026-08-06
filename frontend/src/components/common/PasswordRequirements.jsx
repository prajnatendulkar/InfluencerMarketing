import React from 'react';
import { Check, X } from 'lucide-react';

export const getPasswordCriteria = (password = '') => {
  return [
    { id: 'length', label: 'At least 8 characters', met: password.length >= 8 },
    { id: 'uppercase', label: 'One uppercase letter', met: /[A-Z]/.test(password) },
    { id: 'lowercase', label: 'One lowercase letter', met: /[a-z]/.test(password) },
    { id: 'number', label: 'One number', met: /[0-9]/.test(password) },
    { id: 'special', label: 'One special character', met: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password) },
  ];
};

export const isPasswordValid = (password = '') => {
  const criteria = getPasswordCriteria(password);
  return criteria.every((c) => c.met);
};

export const PasswordRequirements = ({ password = '' }) => {
  const criteria = getPasswordCriteria(password);

  return (
    <div className="p-3.5 rounded-2xl bg-surface-container-high/50 border border-outline/15 text-xs font-mono space-y-2 my-2">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
          Password Policy Checklist
        </span>
        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
          isPasswordValid(password)
            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
            : 'bg-surface-container text-on-surface-variant/70 border border-outline/20'
        }`}>
          {isPasswordValid(password) ? 'Requirements Met' : 'Action Required'}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">
        {criteria.map((item) => (
          <div
            key={item.id}
            className={`flex items-center gap-2 transition-colors duration-200 ${
              item.met ? 'text-emerald-400 font-semibold' : 'text-on-surface-variant/70'
            }`}
          >
            <div
              className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] shrink-0 transition-all ${
                item.met
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shadow-glow-emerald'
                  : 'bg-surface-container text-on-surface-variant/40 border border-outline/20'
              }`}
            >
              {item.met ? <Check className="w-2.5 h-2.5 stroke-[3]" /> : <X className="w-2.5 h-2.5 stroke-[2]" />}
            </div>
            <span className="text-[11px]">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
