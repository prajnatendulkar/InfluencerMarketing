import React, { useState, useEffect } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { GitCompare, Plus, UserMinus, RotateCcw, ArrowLeft, Check, Search, Rocket } from 'lucide-react';
import { Button } from '../components/common/Button';
import { RadarChartCard } from '../components/charts/RadarChartCard';
import { MatchScorePill } from '../components/common/MatchScorePill';
import { Avatar } from '../components/common/Avatar';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';
import { Input } from '../components/common/Input';
import { influencerService } from '../services/influencerService';
import { campaignService } from '../services/campaignService';
import { useToast } from '../contexts/ToastContext';

/**
 * Unified Engagement Rate Formula:
 * Engagement Rate (%) = ((Average Likes + Average Comments) / Average Views) * 100
 */
// Deprecated heuristic function removed; engagement rate now sourced from RandomForestRegressor prediction

export const CompareInfluencers = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { success, warning: toastWarning, error: toastError } = useToast();

  const [comparedCreators, setComparedCreators] = useState([]);
  const [removedCreators, setRemovedCreators] = useState([]);
  const [allAvailableCreators, setAllAvailableCreators] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCampaign, setActiveCampaign] = useState(null);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [modalSearch, setModalSearch] = useState('');

  const getCreatorKey = (creator) => {
    return creator._id || creator.id || creator.channelId || creator.platformId;
  };

  const formatMetric = (val) => {
    if (val === null || val === undefined || val === '' || isNaN(val)) return 'N/A';
    const num = Number(val);
    if (isNaN(num)) return val.toString();
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  const formatEngagement = (creator) => {
    // Prefer stored numeric engagementRate; fallback to legacy string if unavailable
    if (typeof creator.engagementRate === 'number') {
      return `${creator.engagementRate.toFixed(2)}%`;
    }
    if (creator.engagementRate) {
      if (typeof creator.engagementRate === 'string' && creator.engagementRate.includes('%')) {
        return creator.engagementRate;
      }
      const num = Number(creator.engagementRate);
      if (!isNaN(num) && num > 0) return `${num.toFixed(2)}%`;
    }
    // No valid engagementRate available
    return 'N/A';
  };

  // Requirement 6 & 16: Campaign-Driven Data Loading & F5 Page Refresh Persistence
  useEffect(() => {
    const fetchComparedData = async () => {
      setLoading(true);

      const params = new URLSearchParams(location.search);
      const campaignIdParam = params.get('campaignId') || location.state?.campaignId;
      const passedCreators = location.state?.comparedCreators || location.state?.creators;

      try {
        if (campaignIdParam) {
          const cmp = await campaignService.getCampaignById(campaignIdParam);
          if (cmp) {
            setActiveCampaign(cmp);
            const campaignCreators = (cmp.selectedCreators && cmp.selectedCreators.length > 0)
              ? cmp.selectedCreators
              : (cmp.creatorSnapshots || []);
            setComparedCreators(campaignCreators);
            setLoading(false);
            return;
          }
        }

        if (passedCreators && passedCreators.length > 0) {
          setComparedCreators(passedCreators);
          setLoading(false);
          return;
        }

        // Fallback: Retrieve compared items from session storage
        const res = await influencerService.getCompared();
        const items = res.items || (Array.isArray(res) ? res : []);
        setComparedCreators(items);

        const all = await influencerService.getInfluencers();
        setAllAvailableCreators(all || []);
      } catch (err) {
        console.warn('[Compare Engine Log] Error fetching compared creators:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchComparedData();
  }, [location.search, location.state]);

  const removeCreator = async (creator) => {
    const key = getCreatorKey(creator);
    try {
      if (creator._id) {
        await influencerService.removeFromCompare(creator._id);
      }
      setComparedCreators((prev) => prev.filter((c) => getCreatorKey(c) !== key));
      setRemovedCreators((prev) => {
        if (prev.some((c) => getCreatorKey(c) === key)) return prev;
        return [...prev, creator];
      });
      success(`Removed ${creator.name || creator.channelName || creator.creatorName} from active comparison.`);
    } catch (err) {
      toastError('Could not remove creator');
    }
  };

  const addBackCreator = async (creator) => {
    const key = getCreatorKey(creator);
    try {
      if (creator._id) {
        await influencerService.addBackToCompare(creator._id);
      }
      setRemovedCreators((prev) => prev.filter((c) => getCreatorKey(c) !== key));
      setComparedCreators((prev) => {
        if (prev.some((c) => getCreatorKey(c) === key)) return prev;
        return [...prev, creator];
      });
      success(`Restored ${creator.name || creator.channelName || creator.creatorName} to comparison matrix!`);
    } catch (err) {
      toastError('Could not restore creator');
    }
  };

  const handleAddCreatorSelection = async (creator) => {
    const key = getCreatorKey(creator);
    const isAlreadyActive = comparedCreators.some((c) => getCreatorKey(c) === key);

    if (isAlreadyActive) {
      toastWarning(`Creator '${creator.name || creator.channelName}' is already in comparison`);
      return;
    }

    try {
      const savedDoc = await influencerService.addToCompare(creator);
      const newCreatorObj = savedDoc || creator;

      setComparedCreators((prev) => [...prev, newCreatorObj]);
      setRemovedCreators((prev) => prev.filter((c) => getCreatorKey(c) !== key));
      setIsAddModalOpen(false);
      success(`Added ${creator.name || creator.channelName} to comparison matrix.`);
    } catch (err) {
      toastError('Failed to add creator to comparison matrix');
    }
  };

  const handleProceedToDashboard = () => {
    if (comparedCreators.length === 0) {
      toastError('Please keep at least 1 creator in comparison');
      return;
    }
    success('Comparison completed! Redirecting to Dashboard.');
    navigate('/dashboard');
  };

  const buildRadarData = () => {
    if (comparedCreators.length === 0) return [];

    let maxSubs = 0;
    let maxViews = 0;
    let maxLikes = 0;
    let maxComments = 0;
    let maxEngagement = 0;
    let hasMatchScore = false;
    let hasAuthScore = false;

    const creatorMetrics = comparedCreators.map((c) => {
      const name = c.name || c.channelName || c.creatorName || 'Creator';
      const subs = Number(c.subscribers || c.followersCount || 0) || 0;
      const views = Number(c.averageViews || 0) || 0;
      const likes = Number(c.averageLikes || 0) || 0;
      const comments = Number(c.averageComments || 0) || 0;

      const eng = typeof c.engagementRate === 'number' ? c.engagementRate : (typeof c.engagementRate === 'string' ? parseFloat(c.engagementRate) : null);


      if (subs > maxSubs) maxSubs = subs;
      if (views > maxViews) maxViews = views;
      if (likes > maxLikes) maxLikes = likes;
      if (comments > maxComments) maxComments = comments;
      if (eng && eng > maxEngagement) maxEngagement = eng;

      if (typeof c.matchScore === 'number') hasMatchScore = true;
      if (typeof c.authenticityScore === 'number') hasAuthScore = true;

      return { name, subs, views, likes, comments, eng, matchScore: c.matchScore, authScore: c.authenticityScore };
    });

    const metrics = [
      {
        metric: 'Subscribers',
        ...Object.fromEntries(creatorMetrics.map((cm) => [cm.name, maxSubs > 0 ? Math.round((cm.subs / maxSubs) * 100) : 0])),
      },
      {
        metric: 'Avg Views',
        ...Object.fromEntries(creatorMetrics.map((cm) => [cm.name, maxViews > 0 ? Math.round((cm.views / maxViews) * 100) : 0])),
      },
      {
        metric: 'Avg Likes',
        ...Object.fromEntries(creatorMetrics.map((cm) => [cm.name, maxLikes > 0 ? Math.round((cm.likes / maxLikes) * 100) : 0])),
      },
      {
        metric: 'Avg Comments',
        ...Object.fromEntries(creatorMetrics.map((cm) => [cm.name, maxComments > 0 ? Math.round((cm.comments / maxComments) * 100) : 0])),
      },
      {
        metric: 'Engagement Rate',
        ...Object.fromEntries(creatorMetrics.map((cm) => [cm.name, maxEngagement > 0 && cm.eng !== null ? Math.round((cm.eng / maxEngagement) * 100) : 0])),
      },
    ];

    if (hasMatchScore) {
      metrics.unshift({
        metric: 'AI Match',
        ...Object.fromEntries(creatorMetrics.map((cm) => [cm.name, cm.matchScore || 0])),
      });
    }

    if (hasAuthScore) {
      metrics.push({
        metric: 'Authenticity Index',
        ...Object.fromEntries(creatorMetrics.map((cm) => [cm.name, cm.authScore || 0])),
      });
    }

    return metrics;
  };

  const radarData = buildRadarData();

  const availableForModal = allAvailableCreators.filter((creator) => {
    const key = getCreatorKey(creator);
    const isAlreadyActive = comparedCreators.some((c) => getCreatorKey(c) === key);
    if (isAlreadyActive) return false;

    if (!modalSearch.trim()) return true;
    const s = modalSearch.toLowerCase();
    const nameStr = (creator.name || creator.channelName || '').toLowerCase();
    const handleStr = (creator.handle || creator.username || '').toLowerCase();
    const nicheStr = (creator.niche || '').toLowerCase();
    return nameStr.includes(s) || handleStr.includes(s) || nicheStr.includes(s);
  });

  return (
    <div className="space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <Link to="/recommendations" className="inline-flex items-center gap-2 text-xs font-mono text-on-surface-variant hover:text-primary transition-colors mb-2">
            <ArrowLeft className="w-4 h-4" /> Back to Creator Recommendations
          </Link>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-secondary uppercase font-semibold">Side-by-Side Analysis</span>
            <GitCompare className="w-4 h-4 text-primary" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-on-surface mt-1">
            Compare Selected Creators
          </h1>
          {activeCampaign && (
            <p className="text-xs font-mono text-primary mt-1">
              Campaign: <span className="font-bold">{activeCampaign.name}</span> ({activeCampaign.productDomain})
            </p>
          )}
        </div>

        <div className="flex gap-3">
          <Button variant="outline" icon={Plus} onClick={() => setIsAddModalOpen(true)}>
            Add Creator to Compare
          </Button>

          <Button variant="primary" icon={Rocket} onClick={handleProceedToDashboard} className="shadow-glow-primary">
            Complete & Go to Dashboard
          </Button>
        </div>
      </div>

      {loading && (
        <div className="h-64 rounded-3xl bg-surface-container/40 border border-outline/10 animate-pulse flex items-center justify-center font-mono text-xs text-on-surface-variant">
          Loading campaign creator comparison matrix...
        </div>
      )}

      {!loading && comparedCreators.length === 0 && (
        <div className="text-center py-16 bg-surface-container/40 border border-outline/20 rounded-3xl p-8 backdrop-blur-md max-w-xl mx-auto space-y-4">
          <GitCompare className="w-12 h-12 text-primary mx-auto opacity-80" />
          <h3 className="text-xl font-bold text-on-surface">No Active Compared Creators</h3>
          <p className="text-xs font-mono text-on-surface-variant">
            No creators selected for comparison in this campaign.
          </p>
          <Button variant="primary" onClick={() => navigate('/campaigns/new')} className="mt-2">
            Go to Campaign Wizard
          </Button>
        </div>
      )}

      {!loading && comparedCreators.length > 0 && (
        <>
          {/* Active Comparison Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {comparedCreators.map((creator) => {
              const key = getCreatorKey(creator);

              return (
                <div
                  key={key}
                  className="group relative rounded-3xl bg-surface-container/70 border border-outline/20 transition-all duration-300 p-6 flex flex-col justify-between shadow-glass backdrop-blur-xl hover:border-primary/40"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-4">
                      <div className="flex items-center gap-3">
                        <Avatar src={creator.avatar || creator.thumbnail} name={creator.name || creator.channelName || creator.creatorName} size="lg" verified />
                        <div>
                          <h3 className="font-bold text-base text-on-surface group-hover:text-primary transition-colors line-clamp-1">
                            {creator.name || creator.channelName || creator.creatorName}
                          </h3>
                          <div className="text-2xl font-bold font-mono text-tertiary mt-1">{creator.engagementRate !== undefined ? `${creator.engagementRate.toFixed(2)}%` : 'N/A'}</div>
                          <p className="text-xs font-mono text-on-surface-variant">{creator.handle || `@${creator.channelId}`}</p>
                        </div>
                      </div>
                      {typeof creator.matchScore === 'number' ? (
                        <MatchScorePill score={creator.matchScore} />
                      ) : null}
                    </div>

                    <div className="flex flex-wrap gap-2 mb-4">
                      <Badge variant="primary" className="text-xs font-mono">
                        {creator.platform || 'YouTube'}
                      </Badge>
                      {(creator.productDomain || activeCampaign?.productDomain) && (
                        <Badge variant="outline" className="text-xs font-mono text-secondary">
                          {creator.productDomain || activeCampaign?.productDomain}
                        </Badge>
                      )}
                      <Badge variant="surface" className="text-xs font-mono">
                        {creator.niche || activeCampaign?.creatorNiche || 'General'}
                      </Badge>
                    </div>

                    {/* Raw Measurable Creator Metrics */}
                    <div className="grid grid-cols-2 gap-3 p-3 rounded-2xl bg-surface-container-high/40 border border-outline/10 text-xs font-mono mb-4">
                      <div>
                        <p className="text-on-surface-variant text-[10px] uppercase">Subscribers</p>
                        <p className="font-bold text-on-surface text-sm">{formatMetric(creator.subscribers || creator.followersCount || creator.followers)}</p>
                      </div>

                      <div>
                        <p className="text-on-surface-variant text-[10px] uppercase">Engagement Rate</p>
                        <p className="font-semibold text-tertiary">{creator.engagementRate !== undefined ? `${creator.engagementRate.toFixed(2)}%` : '0.0%'}</p>
                      </div>

                      <div>
                        <p className="text-on-surface-variant text-[10px] uppercase">Avg Views</p>
                        <p className="font-bold text-on-surface text-sm">{formatMetric(creator.averageViews)}</p>
                      </div>

                      <div>
                        <p className="text-on-surface-variant text-[10px] uppercase">Authenticity</p>
                        <p className="font-bold text-primary text-sm">
                          {typeof creator.authenticityScore === 'number'
                            ? `${creator.authenticityScore.toFixed(1)}%`
                            : (creator.authenticityScore || 'N/A')}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-outline/10 flex items-center justify-between">
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full border bg-emerald-500/10 text-emerald-400 border-emerald-500/30">
                      CAMPAIGN ROSTER
                    </span>

                    <Button variant="ghost" size="sm" onClick={() => removeCreator(creator)} className="text-red-400 hover:text-red-300">
                      <UserMinus className="w-4 h-4 mr-1" />
                      Remove
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Radar Chart & Dynamic Overview Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <RadarChartCard
              data={radarData}
              title="Comparative Performance Footprint"
              subtitle="Normalized Relative Scores (0–100)"
              influencers={comparedCreators}
            />

            <div className="bg-surface-container/70 border border-outline/20 rounded-3xl p-6 shadow-glass backdrop-blur-xl flex flex-col justify-between">
              <div>
                <h3 className="font-bold text-base text-on-surface mb-2">Campaign Roster Overview</h3>
                <p className="text-xs font-mono text-on-surface-variant leading-relaxed mb-4">
                  Comparing <span className="font-bold text-primary">{comparedCreators.length}</span> creator{comparedCreators.length !== 1 ? 's' : ''} selected for campaign <span className="text-on-surface font-bold">{activeCampaign?.name || ''}</span>.
                </p>

                <div className="space-y-2 font-mono text-xs max-h-48 overflow-y-auto pr-1">
                  {comparedCreators.map((c) => (
                    <div key={getCreatorKey(c)} className="flex items-center justify-between p-2.5 rounded-xl bg-surface-container-high/40 border border-outline/10">
                      <span className="font-semibold text-on-surface">{c.name || c.channelName || c.creatorName}</span>
                      <strong className="text-primary">{c.engagementRate !== undefined ? `${c.engagementRate.toFixed(2)}%` : '0%'}</strong>
                    </div>
                  ))}
                </div>
              </div>

              <Button variant="primary" icon={Rocket} onClick={handleProceedToDashboard} className="w-full mt-6 shadow-glow-primary">
                Complete & Go to Dashboard
              </Button>
            </div>
          </div>
        </>
      )}

      {/* Removed Creators Section */}
      {removedCreators.length > 0 && (
        <div className="pt-6 border-t border-outline/20 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-mono uppercase tracking-wider text-on-surface-variant font-semibold">
              Removed Creators ({removedCreators.length})
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {removedCreators.map((c) => (
              <div key={getCreatorKey(c)} className="flex items-center justify-between p-3 rounded-2xl bg-surface-container/40 border border-outline/10 text-xs font-mono">
                <div className="flex items-center gap-3">
                  <Avatar src={c.avatar || c.thumbnail} name={c.name || c.channelName || c.creatorName} size="sm" />
                  <div>
                    <p className="font-bold text-on-surface">{c.name || c.channelName || c.creatorName}</p>
                    <p className="text-[10px] text-on-surface-variant">{c.handle || `@${c.channelId}`}</p>
                  </div>
                </div>

                <Button variant="ghost" size="sm" onClick={() => addBackCreator(c)} className="text-primary">
                  <RotateCcw className="w-3.5 h-3.5 mr-1" />
                  Add Back
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add Creator Modal */}
      <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title="Add Creator to Compare" maxWidth="max-w-2xl">
        <div className="space-y-4">
          <Input icon={Search} placeholder="Search available creators by name, handle, or niche..." value={modalSearch} onChange={(e) => setModalSearch(e.target.value)} />

          <div className="max-h-80 overflow-y-auto space-y-2 pr-1">
            {availableForModal.length === 0 ? (
              <p className="text-xs font-mono text-on-surface-variant text-center py-6">No additional creators available to add.</p>
            ) : (
              availableForModal.map((creator) => {
                const key = getCreatorKey(creator);

                return (
                  <div
                    key={key}
                    onClick={() => handleAddCreatorSelection(creator)}
                    className="flex items-center justify-between p-3 rounded-2xl border transition-all cursor-pointer bg-surface-container-high/40 border-outline/10 hover:border-primary/40 hover:bg-surface-container-high text-on-surface-variant"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar src={creator.avatar || creator.thumbnail} name={creator.name || creator.channelName} size="sm" />
                      <div>
                        <h4 className="font-bold text-xs text-on-surface">{creator.name || creator.channelName}</h4>
                        <p className="text-[10px] font-mono text-on-surface-variant">{creator.handle || creator.username}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm" className="text-xs">
                        <Plus className="w-3.5 h-3.5 mr-1" />
                        Select
                      </Button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
};
