import React from 'react';
import { Shield } from 'lucide-react';

export const TermsOfServicePage = () => {
  return (
    <div className="space-y-8 pb-16">
      {/* Top Header */}
      <div>
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-tertiary/10 border border-tertiary/20 text-tertiary">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-on-surface">Terms of Service</h1>
            <p className="text-xs font-mono text-on-surface-variant mt-0.5">
              Terms governing the use of the InfluxAI platform.
            </p>
          </div>
        </div>
      </div>

      <div className="p-8 rounded-3xl bg-surface-container/70 border border-outline/20 shadow-glass backdrop-blur-xl space-y-6 font-mono text-xs text-on-surface-variant leading-relaxed">
        <div className="flex items-center justify-between border-b border-outline/10 pb-4 text-[11px]">
          <span>InfluxAI Terms of Service</span>
          <span>Effective Date: August 9, 2026</span>
        </div>

        <section className="space-y-2">
          <h2 className="text-sm font-bold text-on-surface">1. Acceptance of Terms</h2>
          <p>
            By accessing or using the InfluxAI platform, you agree to comply with and be bound by these Terms of Service. If you do not agree to these terms, you may not access the platform.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-bold text-on-surface">2. Account Responsibilities</h2>
          <p>
            Users are responsible for maintaining the confidentiality of account credentials (passwords, JWT bearer access tokens, and Google OAuth logins). You are responsible for all activities that occur under your user account.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-bold text-on-surface">3. Team Accounts & Authorization</h2>
          <p>
            Accounts assigned to a brand team (`teamId`) share access to persisted campaign creators and analytics reports. You agree not to attempt to access, tamper with, or query data belonging to external brand teams.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-bold text-on-surface">4. Creator & Third-Party Platform Data</h2>
          <p>
            Creator discovery and channel statistics are retrieved via third-party APIs (including YouTube Data API v3). Users agree to comply with YouTube's Terms of Service and API Guidelines.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-bold text-on-surface">5. API Usage & Prohibited Activities</h2>
          <p>
            API endpoints are rate-limited to 200 requests per 15-minute window per IP. Prohibited activities include:
          </p>
          <ul className="list-disc list-inside space-y-1 text-[11px] text-on-surface">
            <li>Attempting to bypass authentication or rate limiting mechanisms.</li>
            <li>Attempting cross-team data retrieval or unauthorized access.</li>
            <li>Automated scraping of platform data outside authorized REST API endpoints.</li>
            <li>Submitting malicious payloads or abusing email notification services.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-bold text-on-surface">6. Account Termination & Contact</h2>
          <p>
            InfluxAI reserves the right to suspend or terminate accounts that violate rate limits, security policies, or team isolation rules. For terms inquiries, contact <code>support@influxai.com</code>.
          </p>
        </section>
      </div>
    </div>
  );
};
