import React, { useState } from 'react';
import { Cookie, RotateCcw, ShieldCheck } from 'lucide-react';
import { Button } from '../components/common/Button';
import { useToast } from '../contexts/ToastContext';

export const CookieSettingsPage = () => {
  const { success } = useToast();

  const handleResetPreferences = () => {
    localStorage.removeItem('theme');
    success('Local browser theme preference reset to Light Mode default.');
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Top Header */}
      <div>
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
            <Cookie className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-on-surface">Cookie & Storage Settings</h1>
            <p className="text-xs font-mono text-on-surface-variant mt-0.5">
              Manage how InfluxAI uses browser storage and cookies.
            </p>
          </div>
        </div>
      </div>

      {/* Main Storage Breakdown */}
      <div className="p-8 rounded-3xl bg-surface-container/70 border border-outline/20 shadow-glass backdrop-blur-xl space-y-6 font-mono text-xs text-on-surface-variant leading-relaxed">
        <div className="flex items-center justify-between border-b border-outline/10 pb-4">
          <span className="font-bold text-sm text-on-surface">Essential Local Storage</span>
          <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/30">
            Strictly Necessary
          </span>
        </div>

        <p>
          InfluxAI uses local browser storage exclusively for session authentication state and UI customization:
        </p>

        <div className="space-y-3">
          <div className="p-4 rounded-2xl bg-surface-container-high/40 border border-outline/10 space-y-1">
            <div className="flex items-center justify-between">
              <code className="text-primary font-bold">influxai_token</code>
              <span className="text-[10px] text-on-surface-variant">Session Auth</span>
            </div>
            <p className="text-[11px] text-on-surface-variant">
              Stores your active JWT bearer token for seamless authentication across page navigation and refresh.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-surface-container-high/40 border border-outline/10 space-y-1">
            <div className="flex items-center justify-between">
              <code className="text-secondary font-bold">theme</code>
              <span className="text-[10px] text-on-surface-variant">UI Preference</span>
            </div>
            <p className="text-[11px] text-on-surface-variant">
              Stores your preferred UI color mode (Light / Dark). First-time visitors default to Light Mode.
            </p>
          </div>
        </div>

        {/* Third-Party Tracking Statement */}
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-3 text-emerald-300">
          <ShieldCheck className="w-5 h-5 shrink-0" />
          <p className="text-[11px]">
            <strong>No Tracking Cookies:</strong> InfluxAI does not currently use non-essential tracking cookies or third-party advertising cookies.
          </p>
        </div>

        {/* Preferences Controls */}
        <div className="pt-4 border-t border-outline/10 flex items-center justify-between">
          <span>Reset local UI preferences:</span>
          <Button
            variant="outline"
            size="sm"
            icon={RotateCcw}
            onClick={handleResetPreferences}
            className="font-mono text-xs"
          >
            Reset Theme Preference
          </Button>
        </div>
      </div>
    </div>
  );
};
