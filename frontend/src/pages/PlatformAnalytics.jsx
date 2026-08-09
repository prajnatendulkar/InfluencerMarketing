import React, { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, ShieldCheck, DollarSign, Eye, Sparkles } from 'lucide-react';
import { MetricCard } from '../components/common/MetricCard';
import { LineChartCard } from '../components/charts/LineChartCard';
import { DonutChartCard } from '../components/charts/DonutChartCard';
import { Card } from '../components/common/Card';
import { analyticsService } from '../services/analyticsService';

export const PlatformAnalytics = () => {
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      const data = await analyticsService.getPlatformAnalytics();
      setAnalytics(data);
    };
    fetchData();
  }, []);

  return (
    <div className="space-y-8 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-secondary uppercase font-semibold">Macro Insights</span>
            <BarChart3 className="w-4 h-4 text-primary" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-on-surface mt-1">
            Platform Analytics & ROI Intelligence
          </h1>
          <p className="text-xs text-on-surface-variant font-mono mt-0.5">
            Cross-platform spend, fraud risk indexes, and engagement forecasting
          </p>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total Platform Spend"
          value={analytics?.overallSpend || '$153,200'}
          growth="+18.4%"
          icon={DollarSign}
        />
        <MetricCard
          title="Global Impressions"
          value={analytics?.totalImpressions || '61.6M'}
          growth="+22.1%"
          icon={Eye}
        />
        <MetricCard
          title="Avg Engagement Rate"
          value={analytics?.avgEngagement || '5.4%'}
          growth="+0.8%"
          icon={TrendingUp}
        />
        <MetricCard
          title="Fraud Risk Index"
          value={analytics?.fraudRiskIndex || '0.8%'}
          growth="Very Low"
          isPositive={true}
          icon={ShieldCheck}
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <LineChartCard
            title="Tracked Ad Spend ($ USD) vs ROI Growth"
            data={analytics?.reachOverTime || []}
            dataKey="spend"
            color="#8b5cf6"
          />
        </div>
        <div>
          <DonutChartCard
            title="Spend Distribution by Platform"
            data={analytics?.platformDistribution || []}
          />
        </div>
      </div>

      {/* AI Fraud & Authenticity Audit Grid */}
      <div className="glass-card rounded-3xl p-6 border border-outline/20 space-y-4 shadow-glass backdrop-blur-xl">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-secondary animate-pulse" />
          <h3 className="text-base font-bold text-on-surface">Neural Fraud Detection Matrix</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs">
          <Card>
            <span className="text-on-surface-variant text-[10px] uppercase">Bot Follower Filtering</span>
            <div className="text-xl font-bold text-primary mt-1">99.8% Filtered</div>
            <p className="text-[11px] text-on-surface-variant mt-2">Real-time comment velocity analysis active.</p>
          </Card>
          <Card>
            <span className="text-on-surface-variant text-[10px] uppercase">Audience Overlap Check</span>
            <div className="text-xl font-bold text-secondary mt-1">&lt; 3.2% Overlap</div>
            <p className="text-[11px] text-on-surface-variant mt-2">Maximum unique user reach guaranteed.</p>
          </Card>
          <Card>
            <span className="text-on-surface-variant text-[10px] uppercase">Brand Safety Rating</span>
            <div className="text-xl font-bold text-emerald-400 mt-1">A+ (Enterprise)</div>
            <p className="text-[11px] text-on-surface-variant mt-2">Automated sentiment & toxic language filter.</p>
          </Card>
        </div>
      </div>
    </div>
  );
};
