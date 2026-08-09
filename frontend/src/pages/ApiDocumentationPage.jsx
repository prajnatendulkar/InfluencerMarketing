import React, { useState } from 'react';
import { Code, Shield, Server, CheckCircle2 } from 'lucide-react';
import { Badge } from '../components/common/Badge';

export const ApiDocumentationPage = () => {
  const [activeTab, setActiveTab] = useState('auth');

  return (
    <div className="space-y-8 pb-16">
      {/* Top Header */}
      <div>
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-primary/10 border border-primary/20 text-primary">
            <Code className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-on-surface">API Documentation</h1>
            <p className="text-xs font-mono text-on-surface-variant mt-0.5">
              Build powerful influencer marketing workflows with the InfluxAI platform.
            </p>
          </div>
        </div>
      </div>

      {/* Overview Card */}
      <div className="p-6 rounded-3xl bg-surface-container/70 border border-outline/20 shadow-glass backdrop-blur-xl space-y-3">
        <h2 className="text-base font-bold text-on-surface">Overview</h2>
        <p className="text-xs font-mono text-on-surface-variant leading-relaxed">
          InfluxAI provides REST APIs for creator discovery, campaign management, analytics, authentication, and platform integrations. All API requests and responses use standard JSON format.
        </p>
        <div className="p-3 rounded-2xl bg-surface-container-high/40 border border-outline/10 font-mono text-xs text-primary flex items-center gap-2">
          <Server className="w-4 h-4 shrink-0" />
          <span>Base API URL: <strong className="text-on-surface font-bold">/api/v1</strong></span>
        </div>
      </div>

      {/* Authentication Details */}
      <div className="p-6 rounded-3xl bg-surface-container/70 border border-outline/20 shadow-glass backdrop-blur-xl space-y-4">
        <div className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-secondary" />
          <h2 className="text-base font-bold text-on-surface">Authentication</h2>
        </div>
        <p className="text-xs font-mono text-on-surface-variant leading-relaxed">
          Protected InfluxAI API endpoints require an authenticated user session. Authentication is handled by the platform's JWT bearer authentication system. Include your bearer access token in all HTTP requests:
        </p>
        <pre className="p-3.5 rounded-2xl bg-surface-container-lowest border border-outline/20 font-mono text-xs text-secondary overflow-x-auto">
          Authorization: Bearer &lt;access_token&gt;
        </pre>
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 font-mono text-xs text-on-surface-variant pt-1">
          <li className="flex items-center gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>24-Hour Signed JWT Access Tokens</span>
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>Role & Team-Level Data Authorization</span>
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>Bcrypt Hashed User Password Storage</span>
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>Express IP Rate Limiting Protection</span>
          </li>
        </ul>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-outline/10 pb-3 font-mono text-xs">
        {[
          { key: 'auth', label: 'Authentication APIs' },
          { key: 'influencers', label: 'Creator APIs' },
          { key: 'youtube', label: 'YouTube Integration APIs' },
          { key: 'campaigns', label: 'Campaign APIs' },
          { key: 'analytics', label: 'Analytics & Health APIs' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 rounded-xl font-semibold transition-all ${
              activeTab === tab.key
                ? 'bg-primary text-primary-on shadow-glow-primary'
                : 'bg-surface-container-high/40 text-on-surface-variant hover:text-on-surface'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* API Endpoint Documentation Cards */}
      <div className="space-y-6 font-mono text-xs">
        {activeTab === 'auth' && (
          <>
            <div className="p-6 rounded-3xl bg-surface-container/70 border border-outline/20 shadow-glass space-y-3">
              <div className="flex items-center gap-2">
                <Badge variant="primary">POST</Badge>
                <span className="font-bold text-sm text-on-surface">/api/v1/auth/register</span>
              </div>
              <p className="text-on-surface-variant">Registers a new local brand user account with 5-point password validation.</p>
              <pre className="p-3 rounded-xl bg-surface-container-lowest text-[11px] text-primary overflow-x-auto">
{`// Payload
{
  "name": "Jane Doe",
  "email": "jane@brand.com",
  "password": "Password@123",
  "companyName": "Brand Tech"
}`}
              </pre>
            </div>

            <div className="p-6 rounded-3xl bg-surface-container/70 border border-outline/20 shadow-glass space-y-3">
              <div className="flex items-center gap-2">
                <Badge variant="primary">POST</Badge>
                <span className="font-bold text-sm text-on-surface">/api/v1/auth/login</span>
              </div>
              <p className="text-on-surface-variant">Authenticates credentials and generates a 24-hour application JWT bearer token.</p>
            </div>

            <div className="p-6 rounded-3xl bg-surface-container/70 border border-outline/20 shadow-glass space-y-3">
              <div className="flex items-center gap-2">
                <Badge variant="surface">GET</Badge>
                <span className="font-bold text-sm text-on-surface">/api/v1/auth/me</span>
              </div>
              <p className="text-on-surface-variant">Retrieves authenticated profile details, user role, and brand team context.</p>
            </div>
          </>
        )}

        {activeTab === 'influencers' && (
          <>
            <div className="p-6 rounded-3xl bg-surface-container/70 border border-outline/20 shadow-glass space-y-3">
              <div className="flex items-center gap-2">
                <Badge variant="surface">GET</Badge>
                <span className="font-bold text-sm text-on-surface">/api/v1/influencers</span>
              </div>
              <p className="text-on-surface-variant">Queries team-persisted creators filtered by category or search parameters.</p>
            </div>

            <div className="p-6 rounded-3xl bg-surface-container/70 border border-outline/20 shadow-glass space-y-3">
              <div className="flex items-center gap-2">
                <Badge variant="surface">GET</Badge>
                <span className="font-bold text-sm text-on-surface">/api/v1/influencers/compare</span>
              </div>
              <p className="text-on-surface-variant">Retrieves active compared creators dataset with relative 0–100 normalized scores.</p>
            </div>
          </>
        )}

        {activeTab === 'youtube' && (
          <>
            <div className="p-6 rounded-3xl bg-surface-container/70 border border-outline/20 shadow-glass space-y-3">
              <div className="flex items-center gap-2">
                <Badge variant="surface">GET</Badge>
                <span className="font-bold text-sm text-on-surface">/api/v1/social/youtube/recommendations</span>
              </div>
              <p className="text-on-surface-variant">Queries official YouTube Data API v3 for creators matching Food, Fitness, or Cosmetics domains.</p>
            </div>

            <div className="p-6 rounded-3xl bg-surface-container/70 border border-outline/20 shadow-glass space-y-3">
              <div className="flex items-center gap-2">
                <Badge variant="surface">GET</Badge>
                <span className="font-bold text-sm text-on-surface">/api/v1/social/youtube/channel/:channelId/videos</span>
              </div>
              <p className="text-on-surface-variant">Fetches upload video stats used to compute view-based engagement rates.</p>
            </div>
          </>
        )}

        {activeTab === 'campaigns' && (
          <>
            <div className="p-6 rounded-3xl bg-surface-container/70 border border-outline/20 shadow-glass space-y-3">
              <div className="flex items-center gap-2">
                <Badge variant="primary">POST</Badge>
                <span className="font-bold text-sm text-on-surface">/api/v1/campaigns</span>
              </div>
              <p className="text-on-surface-variant">Creates a new campaign, persists selected creators with teamId, and triggers orphan cleanup.</p>
            </div>

            <div className="p-6 rounded-3xl bg-surface-container/70 border border-outline/20 shadow-glass space-y-3">
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-red-400 border-red-400/30">DELETE</Badge>
                <span className="font-bold text-sm text-on-surface">/api/v1/campaigns/:id</span>
              </div>
              <p className="text-on-surface-variant">Deletes a campaign and cleans up unreferenced orphan creator documents for the team.</p>
            </div>
          </>
        )}

        {activeTab === 'analytics' && (
          <>
            <div className="p-6 rounded-3xl bg-surface-container/70 border border-outline/20 shadow-glass space-y-3">
              <div className="flex items-center gap-2">
                <Badge variant="surface">GET</Badge>
                <span className="font-bold text-sm text-on-surface">/api/v1/analytics/platform</span>
              </div>
              <p className="text-on-surface-variant">Fetches platform macro spend, global impressions, and fraud risk metrics.</p>
            </div>

            <div className="p-6 rounded-3xl bg-surface-container/70 border border-outline/20 shadow-glass space-y-3">
              <div className="flex items-center gap-2">
                <Badge variant="surface">GET</Badge>
                <span className="font-bold text-sm text-on-surface">/api/v1/health</span>
              </div>
              <p className="text-on-surface-variant">Returns operational status for REST API, MongoDB Database, and YouTube API config.</p>
            </div>
          </>
        )}
      </div>

      {/* Response Codes Reference */}
      <div className="p-6 rounded-3xl bg-surface-container/70 border border-outline/20 shadow-glass space-y-4 font-mono text-xs">
        <h2 className="text-base font-bold text-on-surface">Standard HTTP Response Codes</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-on-surface-variant">
          <div className="p-3 rounded-2xl bg-surface-container-high/40 border border-outline/10">
            <span className="text-emerald-400 font-bold">200 OK</span>
            <p className="text-[10px] mt-1">Request successful</p>
          </div>
          <div className="p-3 rounded-2xl bg-surface-container-high/40 border border-outline/10">
            <span className="text-emerald-400 font-bold">201 Created</span>
            <p className="text-[10px] mt-1">Resource created</p>
          </div>
          <div className="p-3 rounded-2xl bg-surface-container-high/40 border border-outline/10">
            <span className="text-amber-400 font-bold">400 Bad Request</span>
            <p className="text-[10px] mt-1">Validation failed</p>
          </div>
          <div className="p-3 rounded-2xl bg-surface-container-high/40 border border-outline/10">
            <span className="text-amber-400 font-bold">401 Unauthorized</span>
            <p className="text-[10px] mt-1">JWT token required</p>
          </div>
          <div className="p-3 rounded-2xl bg-surface-container-high/40 border border-outline/10">
            <span className="text-amber-400 font-bold">403 Forbidden</span>
            <p className="text-[10px] mt-1">Access denied</p>
          </div>
          <div className="p-3 rounded-2xl bg-surface-container-high/40 border border-outline/10">
            <span className="text-amber-400 font-bold">404 Not Found</span>
            <p className="text-[10px] mt-1">Resource missing</p>
          </div>
          <div className="p-3 rounded-2xl bg-surface-container-high/40 border border-outline/10">
            <span className="text-red-400 font-bold">429 Too Many Requests</span>
            <p className="text-[10px] mt-1">Rate limit hit</p>
          </div>
          <div className="p-3 rounded-2xl bg-surface-container-high/40 border border-outline/10">
            <span className="text-red-400 font-bold">500 Server Error</span>
            <p className="text-[10px] mt-1">Internal error</p>
          </div>
        </div>
      </div>
    </div>
  );
};
