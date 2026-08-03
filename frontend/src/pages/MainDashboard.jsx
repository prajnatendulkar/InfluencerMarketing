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
} from 'lucide-react';
import { MetricCard } from '../components/common/MetricCard';
import { Button } from '../components/common/Button';
import { LineChartCard } from '../components/charts/LineChartCard';
import { DonutChartCard } from '../components/charts/DonutChartCard';
import { DataTable } from '../components/tables/DataTable';
import { Badge } from '../components/common/Badge';
import { MatchScorePill } from '../components/common/MatchScorePill';
import { Avatar } from '../components/common/Avatar';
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
        setCampaigns(c);
        setRecommendedCreators(inf.slice(0, 3));
        setAnalytics(a);
      } catch (e) {
        console.error(e);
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
          <Link to={`/reports/${row.id}`} className="font-semibold text-on-surface hover:text-primary transition-colors">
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
          <span className="text-on-surface font-semibold">${row.spent.toLocaleString()}</span>
          <span className="text-on-surface-variant"> / ${row.budget.toLocaleString()}</span>
        </div>
      ),
    },
    {
      header: 'Total Reach',
      accessor: 'reach',
      cell: (row) => <span className="font-mono font-semibold text-secondary">{row.reach}</span>,
    },
    {
      header: 'ROI Multiplier',
      accessor: 'roi',
      sortable: true,
      cell: (row) => <span className="font-mono font-bold text-tertiary">{row.roi}</span>,
    },
    {
      header: 'Action',
      cell: (row) => (
        <Link to={`/reports/${row.id}`}>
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
            Welcome back, {user?.name || 'Alex'}
          </h1>
          <p className="text-xs text-on-surface-variant font-mono mt-0.5">
            Active Brand: <span className="text-primary font-semibold">{user?.brandName || 'Lumina Tech'}</span>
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
          value={metrics?.activeCampaigns || '14'}
          growth={metrics?.campaignsGrowth || '+18.5%'}
          icon={Award}
          subtitle="vs last month"
        />
        <MetricCard
          title="Total Brand Reach"
          value={metrics?.totalReach || '28.4M'}
          growth={metrics?.reachGrowth || '+24.2%'}
          icon={Eye}
          subtitle="across 4 platforms"
        />
        <MetricCard
          title="Average Campaign ROI"
          value={metrics?.avgRoi || '4.8x'}
          growth={metrics?.roiGrowth || '+0.6x'}
          icon={TrendingUp}
          subtitle="forecast score"
        />
        <MetricCard
          title="AI Creators Matched"
          value={metrics?.aiMatchedCreators || '1,240'}
          growth={metrics?.matchRate || '96.8%'}
          icon={Sparkles}
          subtitle="match accuracy"
        />
      </div>

      {/* Analytics Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <LineChartCard
            title="Monthly Audience Reach Growth (Millions)"
            data={analytics?.reachOverTime || []}
            dataKey="reach"
            color="#c0c1ff"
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
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-on-surface">Top AI Recommended Creators</h3>
            <span className="text-xs font-mono text-tertiary bg-tertiary/10 px-2 py-0.5 rounded-full border border-tertiary/20">
              Live Neural Scoring
            </span>
          </div>
          <Link to="/recommendations" className="text-xs font-mono text-primary hover:underline">
            View All ({metrics?.aiMatchedCreators}) →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {recommendedCreators.map((creator) => (
            <div key={creator.id} className="glass-card rounded-xl p-4 border border-outline/20 flex flex-col justify-between">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-3">
                  <Avatar src={creator.avatar} name={creator.name} size="md" verified={creator.verified} />
                  <div>
                    <h4 className="font-bold text-sm text-on-surface">{creator.name}</h4>
                    <p className="text-xs font-mono text-on-surface-variant">{creator.handle}</p>
                  </div>
                </div>
                <MatchScorePill score={creator.matchScore} size="sm" />
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs font-mono py-2 border-y border-outline/10 my-2">
                <div>
                  <span className="text-[10px] text-on-surface-variant uppercase">Followers</span>
                  <p className="font-semibold text-on-surface">{creator.followers}</p>
                </div>
                <div>
                  <span className="text-[10px] text-on-surface-variant uppercase">Engagement</span>
                  <p className="font-semibold text-tertiary">{creator.engagementRate}</p>
                </div>
              </div>

              <Link to={`/influencers/${creator.id}`}>
                <Button variant="ghost" size="sm" className="w-full justify-between mt-1">
                  <span>View Details</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Button>
              </Link>
            </div>
          ))}
        </div>
      </div>

      {/* Campaigns Table */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-on-surface">Recent Active Campaigns</h3>
          <Link to="/campaigns/new" className="text-xs font-mono text-primary hover:underline">
            + Create New Campaign
          </Link>
        </div>

        <DataTable
          columns={campaignColumns}
          data={campaigns}
          isLoading={isLoading}
          searchPlaceholder="Search active campaigns..."
          itemsPerPage={5}
        />
      </div>
    </div>
  );
};
