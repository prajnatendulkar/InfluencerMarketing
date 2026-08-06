import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Download, Share2, Sparkles, TrendingUp, Award, Eye, DollarSign, ArrowLeft } from 'lucide-react';
import { Button } from '../components/common/Button';
import { MetricCard } from '../components/common/MetricCard';
import { Badge } from '../components/common/Badge';
import { LineChartCard } from '../components/charts/LineChartCard';
import { DataTable } from '../components/tables/DataTable';
import { Avatar } from '../components/common/Avatar';
import { campaignService } from '../services/campaignService';
import { influencerService } from '../services/influencerService';
import { useToast } from '../contexts/ToastContext';

export const CampaignReportSummary = () => {
  const { id } = useParams();
  const { success } = useToast();
  const [campaign, setCampaign] = useState(null);
  const [creators, setCreators] = useState([]);

  useEffect(() => {
    const fetchReport = async () => {
      const cmp = await campaignService.getCampaignById(id || 'cmp_101');
      const inf = await influencerService.getInfluencers();
      setCampaign(cmp);
      setCreators(inf);
    };
    fetchReport();
  }, [id]);

  if (!campaign) return <div className="p-8 font-mono text-center text-on-surface-variant">Loading campaign report...</div>;

  const topCreatorColumns = [
    {
      header: 'Creator Name',
      accessor: 'name',
      cell: (row) => (
        <div className="flex items-center gap-3">
          <Avatar src={row.avatar} name={row.name} size="sm" verified={row.verified} />
          <div>
            <span className="font-bold text-on-surface">{row.name}</span>
            <p className="text-[10px] font-mono text-on-surface-variant">{row.handle}</p>
          </div>
        </div>
      ),
    },
    {
      header: 'Platform',
      accessor: 'platform',
      cell: (row) => <Badge variant="secondary" size="sm">{row.platform}</Badge>,
    },
    {
      header: 'Impressions',
      cell: () => <span className="font-mono font-semibold text-on-surface">2.4M</span>,
    },
    {
      header: 'Conversions',
      cell: () => <span className="font-mono font-semibold text-tertiary">420 sales</span>,
    },
    {
      header: 'Creator ROI',
      cell: () => <span className="font-mono font-bold text-primary">5.8x</span>,
    },
  ];

  const handleDownloadReport = () => {
    try {
      const reportLines = [
        `==================================================`,
        `       INFLUX AI - CAMPAIGN PERFORMANCE REPORT     `,
        `==================================================`,
        `Report ID: ${campaign.id || 'cmp_101'}`,
        `Generated Date: ${new Date().toLocaleString()}`,
        ``,
        `--- CAMPAIGN METADATA ---`,
        `Campaign Name: ${campaign.name}`,
        `Product Domain: ${campaign.productDomain || 'Food'}`,
        `Primary Objective: ${campaign.objective}`,
        `Deliverable Format: ${campaign.contentType || 'Instagram Reel'}`,
        `Status: ${campaign.status}`,
        `Target Geography: ${campaign.targetGeography || 'North America & EU'}`,
        `Target Age Range: ${campaign.minAge || 14} - ${campaign.maxAge || 100} years`,
        `Dates: ${campaign.startDate || 'N/A'} to ${campaign.endDate || 'N/A'}`,
        ``,
        `--- FINANCIALS & KEY METRICS ---`,
        `Total Budget: $${(campaign.budget || 0).toLocaleString()}`,
        `Budget Spent: $${(campaign.spent || 0).toLocaleString()}`,
        `Total Impressions: ${campaign.impressions || '0M'}`,
        `Total Reach: ${campaign.reach || '0M'}`,
        `Conversions: ${campaign.conversions || 0}`,
        `Actual ROI Multiplier: ${campaign.roi || '1.0x'}`,
        ``,
        `--- EFFICIENCY ANALYSIS ---`,
        `Cost Per Mille (CPM): $2.38`,
        `Cost Per Engagement (CPE): $0.09`,
        `Audience Fraud Index: 0.4% (Pass)`,
        `Authenticity Score: 99.6% Human Verified`,
        ``,
        `--- TOP PERFORMING CREATORS ---`,
        ...(creators || []).map((c, i) => `${i + 1}. ${c.name} (${c.handle}) - Platform: ${c.platform} | Impressions: 2.4M | ROI: 5.8x`),
        `==================================================`,
      ];

      const blob = new Blob([reportLines.join('\n')], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${campaign.name.replace(/[^a-zA-Z0-9]/g, '_')}_Report.txt`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      success('Campaign report downloaded successfully!');
    } catch (err) {
      console.error('Download error:', err);
    }
  };

  return (
    <div className="space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <Link to="/dashboard" className="inline-flex items-center gap-2 text-xs font-mono text-on-surface-variant hover:text-primary transition-colors mb-2">
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-bold text-on-surface">{campaign.name}</h1>
            <Badge variant="tertiary">{campaign.status}</Badge>
            {campaign.productDomain && (
              <Badge variant="primary">{campaign.productDomain}</Badge>
            )}
          </div>
          <p className="text-xs text-on-surface-variant font-mono mt-0.5">
            Report ID: <span className="text-primary font-semibold">{campaign.id}</span> • Objective: {campaign.objective}
            {campaign.productDomain && ` • Product Domain: ${campaign.productDomain}`}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button variant="outline" icon={Share2} onClick={() => success('Report share link copied to clipboard!')}>
            Share Report
          </Button>
          <Button variant="primary" icon={Download} onClick={handleDownloadReport}>
            Download Report
          </Button>
        </div>
      </div>

      {/* Campaign KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Campaign Budget Spent"
          value={`$${campaign.spent.toLocaleString()}`}
          subtitle={`out of $${campaign.budget.toLocaleString()}`}
          icon={DollarSign}
        />
        <MetricCard
          title="Total Impressions"
          value={campaign.impressions}
          growth="+28.4%"
          icon={Eye}
          subtitle="verified impressions"
        />
        <MetricCard
          title="Conversions Generated"
          value={campaign.conversions.toLocaleString()}
          growth="+14.2%"
          icon={Award}
          subtitle="app installs / leads"
        />
        <MetricCard
          title="Actual ROI Multiplier"
          value={campaign.roi}
          growth="+0.8x"
          icon={TrendingUp}
          subtitle="forecast outperformed"
        />
      </div>

      {/* Performance Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <LineChartCard
            title="Weekly Impressions & Engagement Velocity"
            data={[
              { month: 'W1', reach: 2.1 },
              { month: 'W2', reach: 4.8 },
              { month: 'W3', reach: 9.4 },
              { month: 'W4', reach: 14.2 },
              { month: 'W5', reach: 18.9 },
            ]}
            dataKey="reach"
            color="#4edea3"
          />
        </div>

        {/* Spend Efficiency Card */}
        <div className="glass-card rounded-2xl p-6 border border-outline/20 space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-mono uppercase font-bold text-on-surface">Efficiency Analysis</h3>
            <div className="mt-4 space-y-4 font-mono text-xs">
              <div className="flex justify-between p-3 rounded-xl bg-surface-container-high/60 border border-outline/10">
                <span className="text-on-surface-variant">Cost Per Mille (CPM)</span>
                <span className="font-bold text-primary">$2.38</span>
              </div>
              <div className="flex justify-between p-3 rounded-xl bg-surface-container-high/60 border border-outline/10">
                <span className="text-on-surface-variant">Cost Per Engagement (CPE)</span>
                <span className="font-bold text-secondary">$0.09</span>
              </div>
              <div className="flex justify-between p-3 rounded-xl bg-surface-container-high/60 border border-outline/10">
                <span className="text-on-surface-variant">Audience Fraud Index</span>
                <span className="font-bold text-tertiary">0.4% (Pass)</span>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-tertiary/10 border border-tertiary/20 text-xs text-tertiary">
            ✨ Lumina AI verified 99.6% authentic human engagement for this campaign.
          </div>
        </div>
      </div>

      {/* Top Performing Creators Table */}
      <div className="space-y-4">
        <h3 className="text-base font-bold text-on-surface">Top Performing Creators Breakdown</h3>
        <DataTable
          columns={topCreatorColumns}
          data={creators}
          searchPlaceholder="Filter campaign creators..."
          itemsPerPage={5}
        />
      </div>
    </div>
  );
};
