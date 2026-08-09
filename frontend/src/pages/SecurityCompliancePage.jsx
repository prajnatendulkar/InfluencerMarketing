import React from 'react';
import { Lock, ShieldCheck, Key, Server, Database, AlertCircle } from 'lucide-react';

export const SecurityCompliancePage = () => {
  return (
    <div className="space-y-8 pb-16">
      {/* Top Header */}
      <div>
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
            <Lock className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-on-surface">Security & Compliance</h1>
            <p className="text-xs font-mono text-on-surface-variant mt-0.5">
              Security controls designed to protect InfluxAI accounts, teams and platform data.
            </p>
          </div>
        </div>
      </div>

      {/* Grid of Verified Implemented Security Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-mono text-xs">
        <div className="p-6 rounded-3xl bg-surface-container/70 border border-outline/20 shadow-glass space-y-3">
          <div className="flex items-center gap-2 text-primary font-bold">
            <Key className="w-5 h-5" />
            <span>Authentication Security</span>
          </div>
          <p className="text-on-surface-variant text-[11px] leading-relaxed">
            Protected routes require 24-hour signed JWT bearer token headers (`verifyJWT`). Local account passwords are encrypted using <strong>bcrypt with 10 salt rounds</strong>. Google OAuth 2.0 uses backend token verification before issuing session JWTs.
          </p>
        </div>

        <div className="p-6 rounded-3xl bg-surface-container/70 border border-outline/20 shadow-glass space-y-3">
          <div className="flex items-center gap-2 text-secondary font-bold">
            <ShieldCheck className="w-5 h-5" />
            <span>Team Authorization & Data Isolation</span>
          </div>
          <p className="text-on-surface-variant text-[11px] leading-relaxed">
            MongoDB collections enforce compound indexes on <code>teamId</code> ({'{ teamId: 1, platform: 1, channelId: 1 }'}). Teammates share creator lists while queries block cross-team data access.
          </p>
        </div>

        <div className="p-6 rounded-3xl bg-surface-container/70 border border-outline/20 shadow-glass space-y-3">
          <div className="flex items-center gap-2 text-tertiary font-bold">
            <Server className="w-5 h-5" />
            <span>API Security & Rate Limiting</span>
          </div>
          <p className="text-on-surface-variant text-[11px] leading-relaxed">
            Express server implements <strong>Helmet</strong> for HTTP security headers (XSS Protection, Frameguard, Hide Powered-By), origin-restricted <strong>CORS</strong>, and <strong>express-rate-limit</strong> restricting requests to 200 per 15 minutes per IP.
          </p>
        </div>

        <div className="p-6 rounded-3xl bg-surface-container/70 border border-outline/20 shadow-glass space-y-3">
          <div className="flex items-center gap-2 text-emerald-400 font-bold">
            <Database className="w-5 h-5" />
            <span>YouTube Key & Secret Isolation</span>
          </div>
          <p className="text-on-surface-variant text-[11px] leading-relaxed">
            YouTube Data API v3 key (`YOUTUBE_API_KEY`), MongoDB connection string, and JWT Secrets are stored exclusively in backend <code>.env</code> environment variables. Keys are never rendered or transmitted to frontend browser bundles.
          </p>
        </div>
      </div>

      {/* Compliance Disclaimer Notice */}
      <div className="p-6 rounded-3xl bg-surface-container/70 border border-outline/20 space-y-3 font-mono text-xs">
        <div className="flex items-center gap-2 text-amber-300 font-bold">
          <AlertCircle className="w-5 h-5" />
          <span>Compliance Statement</span>
        </div>
        <p className="text-on-surface-variant text-[11px] leading-relaxed">
          InfluxAI implements robust application-level technical security controls. Formal third-party compliance certifications (such as SOC 2, ISO 27001, HIPAA, or PCI DSS) should not be inferred from these controls unless formally verified.
        </p>
      </div>
    </div>
  );
};
