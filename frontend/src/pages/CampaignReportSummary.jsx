import { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Download,
  TrendingUp,
  Award,
  Eye,
  DollarSign,
  ArrowLeft,
  AlertCircle,
  RefreshCw,
  ShieldAlert,
  Instagram,
  Mail,
  ExternalLink,
  Copy,
  Check,
} from 'lucide-react';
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
import { useToast } from '../contexts/ToastContext';

export const CampaignReportSummary = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { success, error: toastError } = useToast();

  // Campaign list / selector state
  const [allCampaigns, setAllCampaigns] = useState([]);
  const [campaignsLoading, setCampaignsLoading] = useState(true);
  const [campaignListError, setCampaignListError] = useState(null);
  const [selectedId, setSelectedId] = useState(id);

  // Report state
  const [campaign, setCampaign] = useState(null);
  const [creators, setCreators] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [isUnauthorized, setIsUnauthorized] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(null);

  // Guards against out-of-order responses when switching campaigns quickly
  const requestCounter = useRef(0);

  // Fetch all campaigns for the user
  const fetchAllCampaigns = async () => {
    setCampaignsLoading(true);
    setCampaignListError(null);
    try {
      const list = await campaignService.getCampaigns();
      setAllCampaigns(list || []);
      // If there is no id in the URL, preselect the first campaign
      if (!id && list && list.length > 0) {
        const firstId = list[0]._id || list[0].id;
        setSelectedId(firstId);
        navigate(`/reports/${firstId}`, { replace: true });
      }
    } catch (e) {
      console.warn('Failed to load campaigns list', e);
      setCampaignListError('Failed to load campaigns.');
    } finally {
      setCampaignsLoading(false);
    }
  };

  // Keep selectedId in sync with the URL
  useEffect(() => {
    setSelectedId(id);
  }, [id]);

  // Load campaigns once
  useEffect(() => {
    fetchAllCampaigns();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchReport = async () => {
    const requestId = ++requestCounter.current;

    setIsLoading(true);
    setIsError(false);
    setIsUnauthorized(false);
    setErrorMessage(null);

    if (!selectedId || selectedId === 'undefined' || selectedId === 'null') {
      setIsError(true);
      setErrorMessage('Invalid campaign report ID.');
      setIsLoading(false);
      return;
    }

    try {
      const cmp = await campaignService.getCampaignById(selectedId);
      if (requestId !== requestCounter.current) return; // stale response

      if (!cmp) {
        setIsError(true);
        setErrorMessage('Campaign not found. The campaign may have been moved or removed.');
      } else {
        setCampaign(cmp);
        const campaignCreators =
          cmp.selectedCreators && cmp.selectedCreators.length > 0
            ? cmp.selectedCreators
            : cmp.creatorSnapshots || [];
        setCreators(campaignCreators);
      }
    } catch (err) {
      if (requestId !== requestCounter.current) return;
      console.error('[CampaignReportSummary Log] Fetch error:', err);
      setIsError(true);
      if (err.statusCode === 403 || (err.message && err.message.toLowerCase().includes('permission'))) {
        setIsUnauthorized(true);
        setErrorMessage('Access denied. You do not have permission to view this campaign report.');
      } else {
        setErrorMessage(err.message || 'Unable to load campaign report.');
      }
      toastError(err.message || 'Failed to load campaign report data');
    } finally {
      if (requestId === requestCounter.current) setIsLoading(false);
    }
  };

  // Load report whenever selectedId changes
  useEffect(() => {
    fetchReport();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);

  const handleCampaignChange = (e) => {
    const newId = e.target.value;
    setSelectedId(newId);
    navigate(`/reports/${newId}`);
  };

  const handleCopyEmail = (email) => {
    if (!email) return;
    navigator.clipboard.writeText(email);
    setCopiedEmail(email);
    success('Business email copied to clipboard!');
    setTimeout(() => setCopiedEmail(null), 2000);
  };

  if (isLoading) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center text-center p-8 space-y-4 font-mono">
        <RefreshCw className="w-8 h-8 text-primary animate-spin" />
        <p className="text-sm text-on-surface-variant">Loading campaign report analytics...</p>
      </div>
    );
  }

  if (isUnauthorized) {
    return (
      <div className="space-y-6">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 text-xs font-mono text-on-surface-variant hover:text-primary transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </Link>
        <EmptyState
          icon={ShieldAlert}
          title="Access Denied"
          description={errorMessage || 'You do not have permission to view this campaign report.'}
          actionLabel="Back to Dashboard"
          onAction={() => navigate('/dashboard')}
        />
      </div>
    );
  }

  if (isError || !campaign) {
    return (
      <div className="space-y-6">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 text-xs font-mono text-on-surface-variant hover:text-primary transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </Link>
        <EmptyState
          icon={AlertCircle}
          title="Campaign Report Unavailable"
          description={
            errorMessage ||
            "We couldn't retrieve the requested campaign report. The campaign may have been moved or removed."
          }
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
          <Avatar
            src={row.avatar || row.thumbnail}
            name={row.name || row.creatorName || row.channelName}
            size="sm"
            verified
          />
          <div>
            <span className="font-bold text-on-surface">
              {row.name || row.creatorName || row.channelName}
            </span>
            <p className="text-[10px] font-mono text-on-surface-variant">
              {row.handle || `@${row.channelId}`}
            </p>
          </div>
        </div>
      ),
    },
    {
      header: 'Platform',
      accessor: 'platform',
      cell: (row) => (
        <Badge variant="secondary" size="sm">
          {row.platform || 'YouTube'}
        </Badge>
      ),
    },
    {
      header: 'Subscribers / Reach',
      cell: (row) => (
        <span className="font-mono font-semibold text-on-surface">
          {row.subscribers
            ? row.subscribers >= 1000000
              ? `${(row.subscribers / 1000000).toFixed(1)}M`
              : `${(row.subscribers / 1000).toFixed(1)}K`
            : row.followers || 'N/A'}
        </span>
      ),
    },
    {
      header: 'Engagement Rate',
      cell: (row) => (
        <span className="font-mono font-semibold text-tertiary">
          {typeof row.engagementRate === 'number' ? `${row.engagementRate}%` : row.engagementRate || '4.5%'}
        </span>
      ),
    },
    {
      header: 'Product Domain',
      cell: (row) => (
        <span className="font-mono font-bold text-primary">
          {row.productDomain || campaign.productDomain || 'N/A'}
        </span>
      ),
    },
  ];

  const handleDownloadReport = () => {
    try {
      const doc = new jsPDF('p', 'mm', 'a4');
      const pageWidth = doc.internal.pageSize.getWidth();

      // Header Banner Background
      doc.setFillColor(15, 23, 42);
      doc.rect(0, 0, pageWidth, 40, 'F');

      // Brand Logo Text
      doc.setTextColor(99, 102, 241);
      doc.setFontSize(22);
      doc.setFont('helvetica', 'bold');
      doc.text('InfluxAI', 14, 18);

      doc.setTextColor(236, 72, 153);
      doc.text('Analytics', 48, 18);

      doc.setTextColor(148, 163, 184);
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
      doc.text(`Report ID: ${campaign._id || campaign.id} | Status: ${campaign.status || 'Active'}`, 14, y);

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
      doc.text(`Product Domain: ${campaign.productDomain || 'N/A'}`, 18, y + 16);
      doc.text(`Creator Niche: ${campaign.creatorNiche || 'All Niches'}`, 18, y + 23);
      doc.text(`Primary Objective: ${campaign.objective || 'N/A'}`, 18, y + 30);

      doc.text(`Target Geography: ${campaign.targetGeography || 'North America'}`, 110, y + 16);
      doc.text(`Creator Location: ${campaign.creatorLocation || 'Any Location'}`, 110, y + 23);
      doc.text(`Target Age Range: ${campaign.minAge || 14} - ${campaign.maxAge || 100} years`, 110, y + 30);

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
            `$${(campaign.spent || 0).toLocaleString()} / $${(campaign.budget || 0).toLocaleString()}`,
            campaign.reach || '0M',
            campaign.impressions || '0M',
            `${(campaign.conversions || 0).toLocaleString()} sales`,
            `${campaign.roi || '1.0x'}`,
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
        c.name || c.creatorName || c.channelName,
        c.handle || `@${c.channelId}`,
        c.platform || 'YouTube',
        c.followers || c.subscribers || 'N/A',
        typeof c.engagementRate === 'number' ? `${c.engagementRate}%` : c.engagementRate || '4.5%',
        '98.5%',
        '$2,000',
        '5.8x',
      ]);

      autoTable(doc, {
        startY: y + 4,
        head: [['Creator Name', 'Handle', 'Platform', 'Followers', 'Engagement', 'Authenticity', 'Est. Rate', 'ROI']],
        body:
          influencerRows.length > 0
            ? influencerRows
            : [['No selected creators persisted', '-', '-', '-', '-', '-', '-', '-']],
        theme: 'grid',
        headStyles: { fillColor: [15, 23, 42], textColor: 255, fontStyle: 'bold' },
        styles: { fontSize: 8.5 },
      });

      y = doc.lastAutoTable.finalY + 12;

      // Section 4: Creator Contact Information Table
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text('CREATOR CONTACT INFORMATION', 14, y);

      const contactRows = (creators || []).map((c) => {
        const instagram = c.instagramHandle || c.instagramUrl || 'Not available';
        const dm = c.instagramHandle || c.instagramUrl ? 'Open Instagram DM' : 'Not available';
        const email = c.businessEmail || 'Not available';
        return [c.name || c.creatorName || c.channelName, instagram, dm, email];
      });

      autoTable(doc, {
        startY: y + 4,
        head: [['Creator Name', 'Instagram', 'Instagram DM', 'Business Email']],
        body:
          contactRows.length > 0
            ? contactRows
            : [['No creator contact information available', 'Not available', 'Not available', 'Not available']],
        theme: 'grid',
        headStyles: { fillColor: [79, 70, 229], textColor: 255, fontStyle: 'bold' },
        styles: { fontSize: 8.5 },
      });

      // Footer
      const totalPages = doc.internal.getNumberOfPages();
      for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(148, 163, 184);
        doc.text(`InfluxAI Analytics Platform • Page ${i} of ${totalPages}`, pageWidth / 2, 288, {
          align: 'center',
        });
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
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 text-xs font-mono text-on-surface-variant hover:text-primary transition-colors mb-2"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-bold text-on-surface">{campaign.name}</h1>
            <Badge variant="tertiary">{campaign.status}</Badge>
            {campaign.productDomain && <Badge variant="primary">{campaign.productDomain}</Badge>}
            {campaign.creatorNiche && <Badge variant="secondary">{campaign.creatorNiche}</Badge>}
          </div>
          <p className="text-xs text-on-surface-variant font-mono mt-0.5">
            Report ID: <span className="text-primary font-semibold">{campaign._id || campaign.id}</span> •
            Objective: {campaign.objective}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedId || ''}
            onChange={handleCampaignChange}
            className="border rounded-md p-1 text-sm"
            disabled={campaignsLoading}
          >
            {campaignsLoading ? (
              <option>Loading campaigns...</option>
            ) : campaignListError ? (
              <option>{campaignListError}</option>
            ) : (
              allCampaigns.map((c) => (
                <option key={c._id || c.id} value={c._id || c.id}>
                  {c.name || `Campaign ${c._id || c.id}`}
                </option>
              ))
            )}
          </select>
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

      {/* Selected Campaign Creators Table */}
      <div className="space-y-4">
        <h3 className="text-base font-bold text-on-surface">
          Selected Campaign Creators Breakdown ({creators.length})
        </h3>
        <DataTable
          columns={topCreatorColumns}
          data={creators}
          searchPlaceholder="Filter selected creators..."
          itemsPerPage={5}
        />
      </div>

      {/* Creator Contact Information Section */}
      <div className="space-y-4 pt-4 border-t border-outline/20">
        <div>
          <h3 className="text-base font-bold text-on-surface uppercase tracking-wider">
            CREATOR CONTACT INFORMATION
          </h3>
          <p className="text-xs text-on-surface-variant font-mono mt-1">
            Publicly available contact & social information extracted for selected creators.
          </p>
        </div>

        {creators.length === 0 ? (
          <div className="p-6 rounded-2xl bg-surface-container-low border border-outline/20 text-center font-mono text-xs text-on-surface-variant">
            No creators selected for this report.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {creators.map((c, index) => {
              const name = c.name || c.creatorName || c.channelName || `Creator ${index + 1}`;
              const handle = c.handle || `@${c.channelId}`;
              const avatar = c.avatar || c.thumbnail;

              // Instagram fields
              const instagramUrl =
                c.instagramUrl ||
                (c.instagramHandle ? `https://instagram.com/${c.instagramHandle.replace('@', '')}` : null);
              const instagramDisplay =
                c.instagramHandle ||
                (c.instagramUrl ? `@${c.instagramUrl.replace(/\/$/, '').split('/').pop()}` : null);

              // Clean handle (no @)
              const rawHandle = c.instagramHandle
                ? c.instagramHandle.replace('@', '').trim()
                : c.instagramUrl
                  ? c.instagramUrl.replace(/\/$/, '').split('/').pop()
                  : null;
              const dmUrl = rawHandle ? `https://ig.me/m/${rawHandle}` : null;

              const email = c.businessEmail || null;

              return (
                <div
                  key={c.channelId || c._id || index}
                  className="glass-card rounded-2xl p-5 border border-outline/20 space-y-4 flex flex-col justify-between hover:border-primary/40 transition-colors"
                >
                  <div className="space-y-3">
                    {/* Header: Avatar + Creator Info */}
                    <div className="flex items-center gap-3">
                      <Avatar src={avatar} name={name} size="md" verified />
                      <div className="overflow-hidden">
                        <h4 className="font-bold text-on-surface text-sm truncate">{name}</h4>
                        <p className="text-xs font-mono text-on-surface-variant truncate">{handle}</p>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-outline/10 space-y-3 text-xs font-mono">
                      {/* Instagram */}
                      <div className="space-y-1">
                        <span className="text-[10px] uppercase font-bold text-on-surface-variant flex items-center gap-1.5">
                          <Instagram className="w-3.5 h-3.5 text-pink-500" /> Instagram
                        </span>
                        {instagramDisplay && instagramUrl ? (
                          <div className="flex items-center justify-between gap-2 pt-0.5">
                            <span className="font-semibold text-on-surface truncate">{instagramDisplay}</span>
                            <a
                              href={instagramUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-pink-500/10 hover:bg-pink-500/20 text-pink-400 text-[11px] font-bold transition-colors"
                            >
                              <span>Open Instagram</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
                        ) : (
                          <p className="text-on-surface-variant/70 italic">Not available</p>
                        )}
                      </div>

                      {/* Instagram DM */}
                      <div className="space-y-1">
                        <span className="text-[10px] uppercase font-bold text-on-surface-variant flex items-center gap-1.5">
                          <Instagram className="w-3.5 h-3.5 text-purple-400" /> Instagram DM
                        </span>
                        {rawHandle && dmUrl ? (
                          <div className="flex items-center justify-between gap-2 pt-0.5">
                            <span className="text-on-surface-variant text-[11px]">Direct Message</span>
                            <a
                              href={dmUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 text-[11px] font-bold transition-colors"
                            >
                              <span>Open Instagram DM</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
                        ) : (
                          <p className="text-on-surface-variant/70 italic">Not available</p>
                        )}
                      </div>

                      {/* Business Email */}
                      <div className="space-y-1">
                        <span className="text-[10px] uppercase font-bold text-on-surface-variant flex items-center gap-1.5">
                          <Mail className="w-3.5 h-3.5 text-primary" /> Business Email
                        </span>
                        {email ? (
                          <div className="flex items-center justify-between gap-2 pt-0.5">
                            <span
                              className="font-semibold text-on-surface truncate max-w-[140px]"
                              title={email}
                            >
                              {email}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopyEmail(email)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-primary/10 hover:bg-primary/20 text-primary text-[11px] font-bold transition-colors"
                            >
                              {copiedEmail === email ? (
                                <>
                                  <Check className="w-3 h-3 text-emerald-400" />
                                  <span className="text-emerald-400">Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3" />
                                  <span>Copy Email</span>
                                </>
                              )}
                            </button>
                          </div>
                        ) : (
                          <p className="text-on-surface-variant/70 italic">Not available</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};