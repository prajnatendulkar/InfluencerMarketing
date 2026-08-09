import React from 'react';
import { Building2, CheckCircle2, Mail, ShieldCheck, Users, FileSpreadsheet, Server } from 'lucide-react';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';

export const EnterprisePricingPage = () => {
  return (
    <div className="space-y-8 pb-16">
      {/* Top Header */}
      <div>
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-primary/10 border border-primary/20 text-primary">
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-on-surface">Enterprise Pricing</h1>
            <p className="text-xs font-mono text-on-surface-variant mt-0.5">
              Flexible influencer marketing infrastructure built for growing teams and enterprise campaigns.
            </p>
          </div>
        </div>
      </div>

      {/* Main Enterprise Plan Card */}
      <div className="p-8 rounded-3xl bg-surface-container/70 border border-outline/20 shadow-glass backdrop-blur-xl space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-outline/10 pb-6">
          <div>
            <div className="flex items-center gap-2">
              <Badge variant="primary" className="text-xs font-mono">Enterprise Tier</Badge>
              <span className="text-xs font-mono text-secondary font-semibold uppercase">Multi-Team Access</span>
            </div>
            <h2 className="text-2xl font-bold text-on-surface mt-2">InfluxAI Enterprise Solution</h2>
            <p className="text-xs font-mono text-on-surface-variant mt-1">
              Built for organizations managing multiple campaigns, creators, and team accounts.
            </p>
          </div>

          <Button
            variant="primary"
            icon={Mail}
            onClick={() => {
              window.location.href = 'mailto:sales@influxai.com?subject=Enterprise%20Plan%20Inquiry';
            }}
            className="shadow-glow-primary whitespace-nowrap"
          >
            Contact Sales
          </Button>
        </div>

        {/* Core Included Features */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 font-mono text-xs">
          <div className="p-4 rounded-2xl bg-surface-container-high/40 border border-outline/10 space-y-2">
            <div className="flex items-center gap-2 text-primary font-bold">
              <Users className="w-4 h-4" />
              <span>Creator Intelligence</span>
            </div>
            <p className="text-on-surface-variant text-[11px] leading-relaxed">
              Real YouTube API channel stats, product domain classification (Food, Fitness, Cosmetics), and side-by-side creator comparison.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-surface-container-high/40 border border-outline/10 space-y-2">
            <div className="flex items-center gap-2 text-secondary font-bold">
              <FileSpreadsheet className="w-4 h-4" />
              <span>Campaign Management</span>
            </div>
            <p className="text-on-surface-variant text-[11px] leading-relaxed">
              Multi-step campaign wizard, target age constraints (14-100), 6 delivery formats, and instant PDF report download.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-surface-container-high/40 border border-outline/10 space-y-2">
            <div className="flex items-center gap-2 text-tertiary font-bold">
              <ShieldCheck className="w-4 h-4" />
              <span>Team Collaboration & Isolation</span>
            </div>
            <p className="text-on-surface-variant text-[11px] leading-relaxed">
              Team-scoped database storage (`teamId`). Teammates share creator lists while keeping data isolated from outside teams.
            </p>
          </div>
        </div>
      </div>

      {/* Feature Deep Dive Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-mono text-xs">
        <div className="p-6 rounded-3xl bg-surface-container/70 border border-outline/20 space-y-3">
          <h3 className="font-bold text-sm text-on-surface flex items-center gap-2">
            <Server className="w-4 h-4 text-primary" /> Dedicated API Quotas & REST Access
          </h3>
          <ul className="space-y-2 text-on-surface-variant text-[11px]">
            <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Custom YouTube API quota expansion for large discovery</li>
            <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Full REST API access for external CRM & ERP integrations</li>
            <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Webhook notifications for campaign status updates</li>
          </ul>
        </div>

        <div className="p-6 rounded-3xl bg-surface-container/70 border border-outline/20 space-y-3">
          <h3 className="font-bold text-sm text-on-surface flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-secondary" /> Enterprise Support & Security
          </h3>
          <ul className="space-y-2 text-on-surface-variant text-[11px]">
            <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Dedicated onboarding assistance & workflow configuration</li>
            <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Priority 24/7 technical support and SLA guarantees</li>
            <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> End-to-end JWT bearer authentication & bcrypt encryption</li>
          </ul>
        </div>
      </div>
    </div>
  );
};
