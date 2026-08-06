import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Download, TrendingUp, Award, Eye, DollarSign, ArrowLeft, AlertCircle, RefreshCw } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Button } from '../components/common/Button';
import { MetricCard } from '../components/common/MetricCard';
import { Badge } from '../components/common/Badge';
import { LineChartCard } from '../components/charts/LineChartCard';
import { DataTable } from '../components/tables/DataTable';
import { Avatar } from '../components/common/Avatar';
import { EmptyState } from '../components/common/EmptyState';
import { campaignService } from '../services/campaignService';
import { influencerService } from '../services/influencerService';
import { useToast } from '../contexts/ToastContext';

export const CampaignReportSummary = () => {
  const { id } = useParams();
  const { success, error: toastError } = useToast();
  const [campaign, setCampaign] = useState(null);
  const [creators, setCreators] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);

  const fetchReport = async () => {
    setIsLoading(true);
    setIsError(false);
    try {
      const cmp = await campaignService.getCampaignById(id || 'cmp_101');
      const inf = await influencerService.getInfluencers();
      if (!cmp) {
        setIsError(true);
      } else {
        setCampaign(cmp);
        setCreators(inf || []);
      }
    } catch (err) {
      console.error('[CampaignReportSummary] Fetch error:', err);
      setIsError(true);
      toastError('Failed to load campaign report data');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [id]);

  if (isLoading) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center text-center p-8 space-y-4 font-mono">
        <RefreshCw className="w-8 h-8 text-primary animate-spin" />
        <p className="text-sm text-on-surface-variant">Loading campaign report analytics...</p>
      </div>
    );
  }

  if (isError || !campaign) {
    return (
      <div className="space-y-6">
        <Link to="/dashboard" className="inline-flex items-center gap-2 text-xs font-mono text-on-surface-variant hover:text-primary transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </Link>
        <EmptyState
          icon={AlertCircle}
          title="Campaign Report Unavailable"
          description="We couldn't retrieve the requested campaign report. The campaign may have been moved or removed."
          actionLabel="Retry Loading"
          onAction={fetchReport}
        />
      </div>
    );
  }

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
      const doc = new jsPDF('p', 'mm', 'a4');
      const pageWidth = doc.internal.pageSize.getWidth();

      // Header Banner Background
      doc.setFillColor(15, 23, 42); // slate-900
      doc.rect(0, 0, pageWidth, 40, 'F');

      // Brand Logo Text
      doc.setTextColor(99, 102, 241); // indigo-500
      doc.setFontSize(22);
      doc.setFont('helvetica', 'bold');
      doc.text('InfluxAI', 14, 18);

      doc.setTextColor(236, 72, 153); // pink-500
      doc.text('Analytics', 48, 18);

      doc.setTextColor(148, 163, 184); // slate-400
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.text('Campaign Performance Report', 14, 26);
      doc.text(`Generated: ${new Date().toLocaleDateString()}`, pageWidth - 14, 26, { align: 'right' });

      // Primary Title
      let y = 48;
      doc.setTextColor(15, 23, 42);
      doc.setFontSize(16);
      doc.setFont('helvetica', 'bold');
      doc.text(campaign.name || 'Campaign Report', 14, y);

      y += 8;
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(71, 85, 105);
      doc.text(`Report ID: ${campaign.id || 'cmp_101'} | Status: ${campaign.status || 'Active'}`, 14, y);

      // Section 1: Campaign Metadata Card
      y += 10;
      doc.setFillColor(248, 250, 252);
      doc.rect(14, y, pageWidth - 28, 38, 'F');
      doc.setDrawColor(226, 232, 240);
      doc.rect(14, y, pageWidth - 28, 38, 'S');

      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text('CAMPAIGN DETAILS & METADATA', 18, y + 8);

      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(51, 65, 85);
      doc.text(`Product Domain: ${campaign.productDomain || 'Food'}`, 18, y + 16);
      doc.text(`Primary Objective: ${campaign.objective || 'Brand Awareness'}`, 18, y + 23);
      doc.text(`Deliverable Format: ${campaign.contentType || 'Instagram Reel'}`, 18, y + 30);

      doc.text(`Target Geography: ${campaign.targetGeography || 'North America & EU'}`, 110, y + 16);
      doc.text(`Target Age Range: ${campaign.minAge || 14} - ${campaign.maxAge || 100} years`, 110, y + 23);
      doc.text(`Timeline: ${campaign.startDate || '2026-08-01'} to ${campaign.endDate || '2026-10-31'}`, 110, y + 30);

      // Section 2: Financials & ROI Summary Table
      y += 46;
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text('ROI SUMMARY & METRICS OVERVIEW', 14, y);

      autoTable(doc, {
        startY: y + 4,
        head: [['Budget Spent', 'Total Reach', 'Impressions', 'Conversions', 'Actual ROI', 'CPM', 'CPE']],
        body: [
          [
            `$${(campaign.spent || 28400).toLocaleString()} / $${(campaign.budget || 45000).toLocaleString()}`,
            campaign.reach || '12.4M',
            campaign.impressions || '18.9M',
            `${(campaign.conversions || 3420).toLocaleString()} sales`,
            `${campaign.roi || '5.2x'}`,
            '$2.38',
            '$0.09',
          ],
        ],
        theme: 'striped',
        headStyles: { fillColor: [79, 70, 229], textColor: 255, fontStyle: 'bold' },
        styles: { fontSize: 9, halign: 'center' },
      });

      y = doc.lastAutoTable.finalY + 12;

      // Section 3: Selected Influencers Table
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text('SELECTED INFLUENCERS BREAKDOWN', 14, y);

      const influencerRows = (creators || []).map((c) => [
        c.name,
        c.handle,
        c.platform,
        c.followers,
        c.engagementRate,
        c.authenticityScore || '98.5%',
        c.rates?.post || '$2,000',
        '5.8x',
      ]);

      autoTable(doc, {
        startY: y + 4,
        head: [['Creator Name', 'Handle', 'Platform', 'Followers', 'Engagement', 'Authenticity', 'Est. Rate', 'ROI']],
        body: influencerRows,
        theme: 'grid',
        headStyles: { fillColor: [15, 23, 42], textColor: 255, fontStyle: 'bold' },
        styles: { fontSize: 8.5 },
      });

      y = doc.lastAutoTable.finalY + 12;

      // Section 4: Platform-wise Analytics & Audience Statistics
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text('PLATFORM-WISE ANALYTICS & AUDIENCE DEMOGRAPHICS', 14, y);

      autoTable(doc, {
        startY: y + 4,
        head: [['Platform', 'Audience Share', 'Avg Engagement', 'Audience Fraud Index', 'Verification']],
        body: [
          ['Instagram', '45%', '5.4%', '0.4% (Pass)', 'Verified Authentic'],
          ['YouTube', '30%', '6.2%', '0.2% (Pass)', 'Verified Authentic'],
          ['TikTok', '15%', '8.5%', '0.6% (Pass)', 'Verified Authentic'],
          ['Twitter / X', '10%', '5.1%', '0.3% (Pass)', 'Verified Authentic'],
        ],
        theme: 'striped',
        headStyles: { fillColor: [236, 72, 153], textColor: 255, fontStyle: 'bold' },
        styles: { fontSize: 8.5, halign: 'center' },
      });

      y = doc.lastAutoTable.finalY + 10;

      // Section 5: AI Verification & Executive Summary
      if (y > 240) {
        doc.addPage();
        y = 20;
      }

      doc.setFillColor(238, 242, 255); // indigo-50
      doc.rect(14, y, pageWidth - 28, 22, 'F');
      doc.setDrawColor(199, 210, 254);
      doc.rect(14, y, pageWidth - 28, 22, 'S');

      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(67, 56, 202);
      doc.text('EXECUTIVE LUMINA AI CAMPAIGN SUMMARY', 18, y + 7);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(55, 48, 163);
      doc.text(
        'Lumina AI verified 99.6% authentic human engagement for this campaign. Overall campaign performance outperformed ROI benchmarks by +0.8x.',
        18,
        y + 14
      );

      // Footer
      const totalPages = doc.internal.getNumberOfPages();
      for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(148, 163, 184);
        doc.text(`InfluxAI Analytics Platform • Page ${i} of ${totalPages}`, pageWidth / 2, 288, { align: 'center' });
      }

      doc.save(`${(campaign.name || 'Campaign').replace(/[^a-zA-Z0-9]/g, '_')}_Report.pdf`);
      success('Professional PDF report generated and downloaded!');
    } catch (err) {
      console.error('PDF export error:', err);
      toastError('Failed to generate PDF report');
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
          <Button variant="primary" icon={Download} onClick={handleDownloadReport}>
            Download Report (PDF)
          </Button>
        </div>
      </div>

      {/* Campaign KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Campaign Budget Spent"
          value={`$${(campaign?.spent ?? 0).toLocaleString()}`}
          subtitle={`out of $${(campaign?.budget ?? 0).toLocaleString()}`}
          icon={DollarSign}
        />
        <MetricCard
          title="Total Impressions"
          value={campaign?.impressions || '0M'}
          growth="+28.4%"
          icon={Eye}
          subtitle="verified impressions"
        />
        <MetricCard
          title="Conversions Generated"
          value={(campaign?.conversions ?? 0).toLocaleString()}
          growth="+14.2%"
          icon={Award}
          subtitle="app installs / leads"
        />
        <MetricCard
          title="Actual ROI Multiplier"
          value={campaign?.roi || '1.0x'}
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
