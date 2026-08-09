import React from 'react';
import { FileText } from 'lucide-react';

export const PrivacyPolicyPage = () => {
  return (
    <div className="space-y-8 pb-16">
      {/* Top Header */}
      <div>
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-secondary/10 border border-secondary/20 text-secondary">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-on-surface">Privacy Policy</h1>
            <p className="text-xs font-mono text-on-surface-variant mt-0.5">
              How InfluxAI handles account, campaign, creator and analytics information.
            </p>
          </div>
        </div>
      </div>

      <div className="p-8 rounded-3xl bg-surface-container/70 border border-outline/20 shadow-glass backdrop-blur-xl space-y-6 font-mono text-xs text-on-surface-variant leading-relaxed">
        <div className="flex items-center justify-between border-b border-outline/10 pb-4 text-[11px]">
          <span>InfluxAI Data Handling Policy</span>
          <span>Last Updated: August 9, 2026</span>
        </div>

        <section className="space-y-2">
          <h2 className="text-sm font-bold text-on-surface">1. Introduction</h2>
          <p>
            InfluxAI ("we", "our", or "platform") respects your privacy. This policy outlines how user account details, campaign settings, creator statistics, and analytics data are collected, processed, and secured.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-bold text-on-surface">2. Information We Collect</h2>
          <ul className="list-disc list-inside space-y-1 text-[11px] text-on-surface">
            <li><strong>Account Data:</strong> Name, email address, password hash (bcrypt), company/brand name, avatar URL.</li>
            <li><strong>Campaign Data:</strong> Objectives, product domains (Food, Fitness, Cosmetics), budgets, target age constraints (14–100), delivery formats, and selected creators.</li>
            <li><strong>Creator & YouTube Data:</strong> Channel ID, channel name, subscriber count, total views, upload video metrics (views, likes, comments), and category match classifications retrieved via YouTube Data API v3.</li>
            <li><strong>Authentication & Session Data:</strong> Signed JWT bearer tokens and Google OAuth tokens.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-bold text-on-surface">3. How We Use Information</h2>
          <p>
            Collected data is used exclusively to operate application features: authenticating user sessions, calculating view-based engagement rates, executing team campaign discovery, generating PDF campaign summaries, and enforcing rate limits.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-bold text-on-surface">4. Creator & Third-Party Platform Data</h2>
          <p>
            Public creator metrics are retrieved from connected third-party APIs (such as official YouTube Data API v3). We do not collect non-public private credentials of third-party creator accounts.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-bold text-on-surface">5. Team Data Isolation</h2>
          <p>
            Campaign selections and saved creators are indexed by <code>teamId</code>. Teammates belonging to the same brand team share campaign records, while users from external teams cannot view or access your brand's persisted creator selections.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-bold text-on-surface">6. Authentication & Security Controls</h2>
          <p>
            Account passwords are hashed using bcrypt with 10 salt rounds. Application endpoints require 24-hour signed JWT bearer token headers. Backend API keys and database credentials are stored in secure server environment variables.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-bold text-on-surface">7. User Rights & Contact</h2>
          <p>
            Users can access, update, or delete their profile information directly via the Brand Profile settings page or by contacting <code>privacy@influxai.com</code>.
          </p>
        </section>
      </div>
    </div>
  );
};
