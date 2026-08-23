import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  TrendingUp,
  Users,
  Award,
  Eye,
  Plus,
  ArrowUpRight,
  PlusCircle,
  FileSpreadsheet,
} from 'lucide-react';
import { MetricCard } from '../components/common/MetricCard';
import { Button } from '../components/common/Button';
import { LineChartCard } from '../components/charts/LineChartCard';
import { DonutChartCard } from '../components/charts/DonutChartCard';
import { DataTable } from '../components/tables/DataTable';
import { Badge } from '../components/common/Badge';
import { MatchScorePill } from '../components/common/MatchScorePill';
import { Avatar } from '../components/common/Avatar';
import { EmptyState } from '../components/common/EmptyState';
import { campaignService } from '../services/campaignService';
import { influencerService } from '../services/influencerService';
import { analyticsService } from '../services/analyticsService';
import { useAuth } from '../contexts/AuthContext';

export const MainDashboard = () => {
  const { user } = useAuth();
  const [metrics, setMetrics] = useState(null);
  const [campaigns, setCampaigns] = useState([]);
  const [recommendedCreators, setRecommendedCreators] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [m, c, inf, a] = await Promise.all([
          campaignService.getDashboardMetrics(),
          campaignService.getCampaigns(),
          influencerService.getInfluencers(),
          analyticsService.getPlatformAnalytics(),
        ]);
        setMetrics(m);
        setCampaigns(c || []);
        setRecommendedCreators((inf || []).slice(0, 3));
        setAnalytics(a);
      } catch (e) {
        console.error('[MainDashboard] Error loading dashboard datasets:', e);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const campaignColumns = [
    {
      header: 'Campaign Name',
      accessor: 'name',
      sortable: true,
      cell: (row) => (
        <div className="flex flex-col">
          <Link to={`/reports/${row._id || row.id}`} className="font-semibold text-on-surface hover:text-primary transition-colors">
            {row.name}
          </Link>
          <span className="text-[11px] text-on-surface-variant font-mono">{row.objective}</span>
        </div>
      ),
    },
    {
      header: 'Status',
      accessor: 'status',
      cell: (row) => {
        let variant = 'primary';
        if (row.status === 'active') variant = 'tertiary';
        if (row.status === 'completed') variant = 'secondary';
        if (row.status === 'draft') variant = 'neutral';
        return <Badge variant={variant}>{row.status}</Badge>;
      },
    },
    {
      header: 'Budget / Spent',
      accessor: 'spent',
      sortable: true,
      cell: (row) => (
        <div className="font-mono text-xs">
          <span className="text-on-surface font-semibold">${(row.spent || 0).toLocaleString()}</span>
          <span className="text-on-surface-variant"> / ${(row.budget || 0).toLocaleString()}</span>
        </div>
      ),
    },
    {
      header: 'Total Reach',
      accessor: 'reach',
      cell: (row) => <span className="font-mono font-semibold text-secondary">{row.reach || '0M'}</span>,
    },
    {
      header: 'ROI Multiplier',
      accessor: 'roi',
      sortable: true,
      cell: (row) => <span className="font-mono font-bold text-tertiary">{row.roi || '1.0x'}</span>,
    },
    {
      header: 'Action',
      cell: (row) => (
        <Link to={`/reports/${row._id || row.id}`}>
          <Button variant="ghost" size="sm">
            Report <ArrowUpRight className="w-3.5 h-3.5 ml-1" />
          </Button>
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-secondary uppercase font-semibold">Dashboard Overview</span>
            <Sparkles className="w-4 h-4 text-primary animate-pulse" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-on-surface mt-1">
            Welcome back, {user?.name || 'Brand Manager'}
          </h1>
          <p className="text-xs text-on-surface-variant font-mono mt-0.5">
            Active Brand: <span className="text-primary font-semibold">{user?.brandName || 'Brand Workspace'}</span>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link to="/recommendations">
            <Button variant="secondary" icon={Users}>
              Discover Creators
            </Button>
          </Link>
          <Link to="/campaigns/new">
            <Button variant="primary" icon={Plus}>
              New Campaign
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Active Campaigns"
          value={metrics ? metrics.activeCampaigns : 0}
          growth={metrics?.campaignsGrowth || '0%'}
          icon={Award}
          subtitle="team active total"
        />
        <MetricCard
          title="Total Brand Reach"
          value={metrics?.totalReach || '0.0M'}
          growth={metrics?.reachGrowth || '0%'}
          icon={Eye}
          subtitle="across campaign platforms"
        />
        <MetricCard
          title="Average Campaign ROI"
          value={metrics?.avgRoi || '0.0x'}
          growth={metrics?.roiGrowth || '0.0x'}
          icon={TrendingUp}
          subtitle="forecast performance"
        />
        <MetricCard
          title="AI Creators Persisted"
          value={metrics ? metrics.aiMatchedCreators : 0}
          growth={metrics?.matchRate || '0%'}
          icon={Sparkles}
          subtitle="team-scoped saved"
        />
      </div>

      {/* Analytics Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <LineChartCard
            title="Monthly Audience Reach Growth (Millions)"
            data={analytics?.reachOverTime || []}
            dataKey="reach"
            color="#8b5cf6"
          />
        </div>
        <div>
          <DonutChartCard
            title="Platform Reach Distribution"
            data={analytics?.platformDistribution || []}
          />
        </div>
      </div>

      {/* Top AI Match Recommendations Bar */}
      {recommendedCreators.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-on-surface font-sans">Top Team Persisted Creators</h3>
              <span className="text-xs font-mono text-tertiary bg-tertiary/10 px-2 py-0.5 rounded-full border border-tertiary/20">
                Team Scoped
              </span>
            </div>
            <Link to="/recommendations" className="text-xs font-mono text-primary hover:underline">
              Discover More Creators →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {recommendedCreators.map((creator) => (
              <div key={creator._id || creator.id} className="glass-card rounded-2xl p-4 border border-outline/20 flex flex-col justify-between">
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3">
                    <Avatar src={creator.avatar} name={creator.name || creator.channelName} size="md" verified={creator.verified} />
                    <div>
                      <h4 className="font-bold text-sm text-on-surface">{creator.name || creator.channelName}</h4>
                      <p className="text-xs font-mono text-on-surface-variant">{creator.handle || `@${creator.channelId}`}</p>
                    </div>
                  </div>
                  <MatchScorePill score={creator.matchScore || 90} size="sm" />
                </div>

                <div className="grid grid-cols-3 gap-2 text-xs font-mono py-2 border-y border-outline/10 my-2">
                  <div>
                    <span className="text-[10px] text-on-surface-variant uppercase">Subscribers</span>
                    <p className="font-semibold text-on-surface">{(creator.subscribers || 0).toLocaleString()}</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-on-surface-variant uppercase">Engagement</span>
                    <p className="font-semibold text-tertiary">{typeof creator.engagementRate === 'number' ? `${creator.engagementRate.toFixed(2)}%` : (creator.engagementRate || '0.0%')}</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-on-surface-variant uppercase">Authenticity</span>
                    <p className="font-semibold text-primary">
                      {typeof creator.authenticityScore === 'number'
                        ? `${creator.authenticityScore.toFixed(1)}%`
                        : (creator.authenticityScore || 'N/A')}
                    </p>
                  </div>
                </div>

                <Link to={`/influencers/${creator._id || creator.id}`}>
                  <Button variant="ghost" size="sm" className="w-full justify-between mt-1">
                    <span>View Details</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Campaigns Table or Clean Empty State */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-on-surface">Recent Active Campaigns</h3>
          <Link to="/campaigns/new" className="text-xs font-mono text-primary hover:underline">
            + Create New Campaign
          </Link>
        </div>

        {campaigns.length > 0 ? (
          <DataTable
            columns={campaignColumns}
            data={campaigns}
            isLoading={isLoading}
            searchPlaceholder="Search active campaigns..."
            itemsPerPage={5}
          />
        ) : (
          <EmptyState
            title="No campaigns yet"
            description="You have not created any marketing campaigns for your brand workspace."
            actionText="Create Campaign"
            onAction={() => window.location.href = '/campaigns/new'}
            icon={FileSpreadsheet}
          />
        )}
      </div>
    </div>
  );
};
