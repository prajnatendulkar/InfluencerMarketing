import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="w-full bg-surface-container-lowest border-t border-outline/20 py-12 px-6 lg:px-12 text-xs text-on-surface-variant">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-primary-gradient p-0.5 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-surface-container-lowest" />
            </div>
            <span className="font-bold text-base text-on-surface">InfluxAI</span>
          </div>
          <p className="text-xs text-on-surface-variant leading-relaxed">
            Enterprise AI platform for creator discovery, campaign wizardry, and real-time ROI forecasting.
          </p>
        </div>

        <div>
          <h5 className="font-mono text-xs font-semibold text-on-surface uppercase tracking-wider mb-3">
            Platform
          </h5>
          <ul className="space-y-2">
            <li><Link to="/recommendations" className="hover:text-primary transition-colors">Creator Discovery</Link></li>
            <li><Link to="/compare" className="hover:text-primary transition-colors">Influencer Comparison</Link></li>
            <li><Link to="/campaigns/new" className="hover:text-primary transition-colors">Campaign Wizard</Link></li>
            <li><Link to="/analytics" className="hover:text-primary transition-colors">Platform Analytics</Link></li>
          </ul>
        </div>

        <div>
          <h5 className="font-mono text-xs font-semibold text-on-surface uppercase tracking-wider mb-3">
            Resources
          </h5>
          <ul className="space-y-2">
            <li><a href="#docs" className="hover:text-primary transition-colors">API Documentation</a></li>
            <li><a href="#guides" className="hover:text-primary transition-colors">Creator Matching Guide</a></li>
            <li><a href="#pricing" className="hover:text-primary transition-colors">Enterprise Pricing</a></li>
            <li><a href="#status" className="hover:text-primary transition-colors">System Status</a></li>
          </ul>
        </div>

        <div>
          <h5 className="font-mono text-xs font-semibold text-on-surface uppercase tracking-wider mb-3">
            Legal & Security
          </h5>
          <ul className="space-y-2">
            <li><a href="#privacy" className="hover:text-primary transition-colors">Privacy Policy</a></li>
            <li><a href="#terms" className="hover:text-primary transition-colors">Terms of Service</a></li>
            <li><a href="#security" className="hover:text-primary transition-colors">Security & Compliance</a></li>
            <li><a href="#cookies" className="hover:text-primary transition-colors">Cookie Settings</a></li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto mt-8 pt-6 border-t border-outline/10 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-[11px]">
        <p>© 2026 InfluxAI Marketing Technologies Inc. All rights reserved.</p>
        <p className="text-secondary">Designed with Lumina Tech Glassmorphism System</p>
      </div>
    </footer>
  );
};
