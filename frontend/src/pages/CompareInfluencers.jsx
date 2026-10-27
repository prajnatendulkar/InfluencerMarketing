import React, { useState, useEffect } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { GitCompare, Plus, UserMinus, RotateCcw, ArrowLeft, Check, Search, Rocket, Sparkles, RefreshCw, Eye } from 'lucide-react';
import { Button } from '../components/common/Button';
import { RadarChartCard } from '../components/charts/RadarChartCard';
import { MatchScorePill } from '../components/common/MatchScorePill';
import { Avatar } from '../components/common/Avatar';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';
import { Input } from '../components/common/Input';
import { influencerService } from '../services/influencerService';
import { campaignService } from '../services/campaignService';
import { youtubeService } from '../services/youtubeService';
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
  const [modalSearchResults, setModalSearchResults] = useState([]);
  const [isSearchingModal, setIsSearchingModal] = useState(false);
  const [isAnalyzingSentiment, setIsAnalyzingSentiment] = useState(false);
  const [selectedDetailKeys, setSelectedDetailKeys] = useState([]);

  useEffect(() => {
    if (comparedCreators && comparedCreators.length > 0) {
      const keys = comparedCreators.slice(0, 4).map((c) => c._id || c.id || c.channelId || c.platformId);
      setSelectedDetailKeys(keys);
    } else {
      setSelectedDetailKeys([]);
    }
  }, [comparedCreators]);

  const toggleDetailSelection = (creator) => {
    const key = creator._id || creator.id || creator.channelId || creator.platformId;
    if (selectedDetailKeys.includes(key)) {
      setSelectedDetailKeys((prev) => prev.filter((k) => k !== key));
    } else {
      if (selectedDetailKeys.length >= 4) {
        toastWarning('Maximum 4 influencers can be selected for detailed information.');
        return;
      }
      setSelectedDetailKeys((prev) => [...prev, key]);
    }
  };

  const handleViewInfluencerInformation = () => {
    const selectedCreatorsForDetail = comparedCreators.filter((c) => {
      const key = c._id || c.id || c.channelId || c.platformId;
      return selectedDetailKeys.includes(key);
    });

    if (selectedCreatorsForDetail.length === 0) {
      toastWarning('Please select at least 1 creator to view detailed information.');
      return;
    }

    const first = selectedCreatorsForDetail[0];
    const targetId = first._id || first.id || first.channelId || first.platformId;

    navigate(`/influencers/${targetId}`, {
      state: {
        creator: first,
        creators: selectedCreatorsForDetail,
        comparedCreators: comparedCreators,
        activeCampaign: activeCampaign,
        fromCompare: true,
      },
    });
  };

  useEffect(() => {
    if (!isAddModalOpen) return;

    const timer = setTimeout(async () => {
      const queryTerm = modalSearch.trim() || (activeCampaign?.productDomain ? `${activeCampaign.productDomain} creator` : 'popular youtube creator');
      setIsSearchingModal(true);
      try {
        const res = await youtubeService.searchCreators({ query: queryTerm });
        setModalSearchResults(res.creators || []);
      } catch (err) {
        console.warn('[Compare Modal] YouTube search error:', err.message);
        setModalSearchResults([]);
      } finally {
        setIsSearchingModal(false);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [modalSearch, isAddModalOpen, activeCampaign]);

  const handleAnalyzeSentiment = async () => {
    if (comparedCreators.length === 0) return;
    setIsAnalyzingSentiment(true);

    const channelIds = comparedCreators
      .map((c) => c.channelId || c.platformId)
      .filter(Boolean);

    let batchRes = {};
    if (channelIds.length > 0) {
      try {
        batchRes = await youtubeService.getBatchSentiment(channelIds);
      } catch (err) {
        console.warn('[Compare Sentiment] Error fetching batch sentiment:', err);
      }
    }

    setComparedCreators((prev) =>
      prev.map((c) => {
        const channelId = c.channelId || c.platformId;
        if (!channelId) {
          return {
            ...c,
            sentimentAnalyzed: true,
            sentimentError: 'No YouTube comments available for analysis.',
          };
        }

        const res = batchRes[channelId];
        if (res && !res.commentsDisabled && res.sentiment) {
          return {
            ...c,
            sentimentAnalyzed: true,
            sentimentError: null,
            sentiment: res.sentiment,
            sentimentConfidence: res.confidence ?? res.sentimentConfidence,
            positivePercentage: res.positive_percentage ?? res.positivePercentage,
            neutralPercentage: res.neutral_percentage ?? res.neutralPercentage,
            negativePercentage: res.negative_percentage ?? res.negativePercentage,
            authenticityScore: res.authenticity_score ?? res.authenticityScore ?? c.authenticityScore,
          };
        } else {
          return {
            ...c,
            sentimentAnalyzed: true,
            sentimentError: 'Comments are disabled or unavailable for this YouTube channel.',
          };
        }
      })
    );

    setIsAnalyzingSentiment(false);
    success('Comment sentiment analysis completed for compared influencers.');
  };

  
  
const handleAnalyzeAuthenticity = async () => {
  if (comparedCreators.length === 0) return;

  setIsAnalyzingSentiment(true);

  try {
    const channelIds = comparedCreators
      .map((creator) => creator.channelId || creator.platformId)
      .filter(Boolean);

    if (channelIds.length === 0) {
      toastError('No YouTube channel IDs found.');
      return;
    }

    const batchResult = await youtubeService.getBatchSentiment(channelIds);

    const updatedCreators = comparedCreators.map((creator) => {
      const channelId = creator.channelId || creator.platformId;
      const result = batchResult[channelId];

      if (!result || result.commentsDisabled) {
        return {
          ...creator,
          authenticityError: 'Comments unavailable for analysis.',
        };
      }

      return {
        ...creator,
        authenticityScore: result.authenticityScore,
        sentiment: result.sentiment,
        sentimentConfidence: result.sentimentConfidence,
        positivePercentage: result.positivePercentage,
        neutralPercentage: result.neutralPercentage,
        negativePercentage: result.negativePercentage,
        authenticityError: null,
      };
    });

    setComparedCreators(updatedCreators);
    success('Authenticity analysis completed.');
  } catch (err) {
    console.error('[Authenticity Analysis]', err);
    toastError('Could not calculate authenticity. Please check the backend.');
  } finally {
    setIsAnalyzingSentiment(false);
  }
};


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
    if (comparedCreators.length >= 4) {
      toastWarning('Maximum 4 influencers can be compared at a time.');
      return;
    }

    const key = getCreatorKey(creator);
    const isAlreadyActive = comparedCreators.some((c) => getCreatorKey(c) === key);

    if (isAlreadyActive) {
      toastWarning(`Creator '${creator.name || creator.channelName}' is already in comparison`);
      return;
    }

    const formattedCreator = {
      ...creator,
      _id: creator._id || creator.id || creator.channelId,
      id: creator.id || creator.channelId,
      channelId: creator.channelId || creator.platformId || creator.id,
      platformId: creator.platformId || creator.channelId || creator.id,
      name: creator.name || creator.channelName || creator.creatorName || 'YouTube Creator',
      channelName: creator.channelName || creator.name || 'YouTube Creator',
      handle: creator.handle || creator.username || `@${creator.channelId || creator.id}`,
      avatar: creator.avatar || creator.thumbnail,
      thumbnail: creator.thumbnail || creator.avatar,
      platform: creator.platform || 'YouTube',
      subscribers: Number(creator.subscribers || creator.followersCount || 0),
      engagementRate: typeof creator.engagementRate === 'number' ? creator.engagementRate : 0,
      averageViews: Number(creator.averageViews || 0),
      averageLikes: Number(creator.averageLikes || 0),
      averageComments: Number(creator.averageComments || 0),
      authenticityScore: typeof creator.authenticityScore === 'number' ? creator.authenticityScore : 'N/A',
      matchScore: creator.matchScore || 85,
      productDomain: creator.productDomain || activeCampaign?.productDomain || '',
      niche: creator.niche || activeCampaign?.creatorNiche || 'General',
      country: creator.country || 'N/A',
    };

    try {
      if (influencerService.addToCompare) {
        await influencerService.addToCompare(formattedCreator).catch(() => {});
      }
    } catch (err) {
      // non-blocking
    }

    setComparedCreators((prev) => [...prev, formattedCreator]);
    setRemovedCreators((prev) => prev.filter((c) => getCreatorKey(c) !== key));
    setIsAddModalOpen(false);
    success(`Added ${formattedCreator.name || formattedCreator.channelName} to comparison matrix.`);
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

  const availableForModal = modalSearchResults.filter((creator) => {
    const key = getCreatorKey(creator);
    const isAlreadyActive = comparedCreators.some((c) => getCreatorKey(c) === key);
    return !isAlreadyActive;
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

        <div className="flex flex-wrap gap-3">
          <Button
            variant="secondary"
            icon={isAnalyzingSentiment ? RefreshCw : Sparkles}
            onClick={handleAnalyzeSentiment}
            disabled={isAnalyzingSentiment || comparedCreators.length === 0}
            className={isAnalyzingSentiment ? 'animate-pulse' : ''}
          >
            {isAnalyzingSentiment ? 'Analyzing sentiment...' : 'Analyze Comment Sentiment'}
          </Button>
          
<Button
  variant="secondary"
  icon={Sparkles}
  onClick={handleAnalyzeAuthenticity}
  disabled={isAnalyzingSentiment || comparedCreators.length === 0}
>
  {isAnalyzingSentiment
    ? 'Analyzing authenticity...'
    : 'Analyze Authenticity'}
</Button>

          

          <Button
            variant="primary"
            icon={Eye}
            onClick={handleViewInfluencerInformation}
            disabled={selectedDetailKeys.length === 0}
            className="shadow-glow-primary"
          >
            View Influencer Information ({selectedDetailKeys.length}/4)
          </Button>

          {comparedCreators.length < 4 ? (
            <Button variant="outline" icon={Plus} onClick={() => setIsAddModalOpen(true)}>
              Add Creator to Compare
            </Button>
          ) : (
            <Button variant="outline" icon={Plus} disabled className="opacity-50 cursor-not-allowed text-xs">
              Max 4 Creators Reached
            </Button>
          )}

          <Button variant="outline" icon={Rocket} onClick={handleProceedToDashboard}>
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
          {/* Detailed Information Selection Panel */}
          <div className="glass-card rounded-3xl p-5 border border-outline/20 space-y-4 font-mono">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-xs uppercase font-bold text-on-surface tracking-wider flex items-center gap-2">
                  <Eye className="w-4 h-4 text-primary" />
                  SELECT INFLUENCERS FOR DETAILED INFORMATION
                </h3>
                <p className="text-xs text-on-surface-variant mt-0.5">
                  Select 1 to 4 compared creators to inspect their full profile, sentiment, audience & rate breakdown.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold text-primary">
                  Selected: {selectedDetailKeys.length} / 4
                </span>
                <Button
                  variant="primary"
                  icon={Eye}
                  onClick={handleViewInfluencerInformation}
                  disabled={selectedDetailKeys.length === 0}
                  className="shadow-glow-primary text-xs py-2"
                >
                  View Influencer Information
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-outline/10">
              {comparedCreators.map((c) => {
                const key = c._id || c.id || c.channelId || c.platformId;
                const isSelected = selectedDetailKeys.includes(key);
                const name = c.name || c.channelName || c.creatorName || 'Creator';
                const isMaxReached = selectedDetailKeys.length >= 4 && !isSelected;

                return (
                  <div
                    key={key}
                    onClick={() => !isMaxReached && toggleDetailSelection(c)}
                    className={`flex items-center gap-3 p-3 rounded-2xl border transition-all cursor-pointer select-none text-xs ${
                      isSelected
                        ? 'bg-primary/10 border-primary text-on-surface'
                        : isMaxReached
                        ? 'bg-surface-container/20 border-outline/10 text-on-surface-variant/40 cursor-not-allowed'
                        : 'bg-surface-container-high/40 border-outline/10 text-on-surface-variant hover:border-primary/40'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      disabled={isMaxReached}
                      onChange={() => {}}
                      className="w-4 h-4 rounded border-outline/30 text-primary focus:ring-primary accent-primary shrink-0"
                    />
                    <Avatar src={c.avatar || c.thumbnail} name={name} size="sm" />
                    <div className="overflow-hidden space-y-0.5">
                      <h4 className="font-bold text-on-surface text-xs truncate">{name}</h4>
                      <p className="text-[10px] font-mono text-on-surface-variant truncate">
                        {c.handle || `@${c.channelId}`}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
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

                    {/* Comment Sentiment Analysis */}
                    {isAnalyzingSentiment && !creator.sentimentAnalyzed && (
                      <div className="mb-4 p-3 rounded-2xl bg-surface-container-high/40 border border-outline/10 text-xs font-mono">
                        <div className="flex items-center gap-2 text-amber-400 text-xs font-semibold animate-pulse">
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          <span>Analyzing comment sentiment...</span>
                        </div>
                      </div>
                    )}

                    {creator.sentimentAnalyzed && (
                      <div className="mb-4 p-3 rounded-2xl bg-surface-container-high/40 border border-outline/10 text-xs font-mono">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[10px] uppercase font-bold text-on-surface-variant tracking-wider">Comment Sentiment</span>
                          {creator.sentimentError ? (
                            <span className="text-amber-400 text-[11px] font-semibold">Unavailable</span>
                          ) : (
                            <div className="flex items-center gap-1.5 font-bold">
                              <span className={
                                creator.sentiment === 'POSITIVE' ? 'text-emerald-400' :
                                creator.sentiment === 'NEUTRAL' ? 'text-amber-400' :
                                'text-rose-400'
                              }>
                                {creator.sentiment}
                              </span>
                              <span className="text-on-surface-variant text-[11px]">
                                {typeof creator.sentimentConfidence === 'number'
                                  ? `${Math.round(creator.sentimentConfidence * 100)}%`
                                  : ''}
                              </span>
                            </div>
                          )}
                        </div>

                        {creator.sentimentError ? (
                          <div className="text-[11px] text-on-surface-variant leading-tight space-y-1">
                            <p className="font-semibold text-on-surface-variant">Sentiment unavailable</p>
                            <p className="text-[10px] text-amber-400/90">{creator.sentimentError}</p>
                          </div>
                        ) : (
                          <div className="grid grid-cols-3 gap-1 text-[11px] text-center pt-1 border-t border-outline/10">
                            <div>
                              <span className="text-on-surface-variant block text-[10px]">Positive</span>
                              <span className="font-bold text-emerald-400">
                                {typeof creator.positivePercentage === 'number' ? `${creator.positivePercentage.toFixed(0)}%` : 'N/A'}
                              </span>
                            </div>
                            <div>
                              <span className="text-on-surface-variant block text-[10px]">Neutral</span>
                              <span className="font-bold text-amber-400">
                                {typeof creator.neutralPercentage === 'number' ? `${creator.neutralPercentage.toFixed(0)}%` : 'N/A'}
                              </span>
                            </div>
                            <div>
                              <span className="text-on-surface-variant block text-[10px]">Negative</span>
                              <span className="font-bold text-rose-400">
                                {typeof creator.negativePercentage === 'number' ? `${creator.negativePercentage.toFixed(0)}%` : 'N/A'}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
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
      <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title="Add Creator to Compare (Max 4)" maxWidth="max-w-2xl">
        <div className="space-y-4">
          <Input
            icon={Search}
            placeholder="Search YouTube creators (e.g. BLACKPINK, MrBeast, PewDiePie)..."
            value={modalSearch}
            onChange={(e) => setModalSearch(e.target.value)}
          />

          <div className="max-h-80 overflow-y-auto space-y-2 pr-1">
            {isSearchingModal ? (
              <div className="flex items-center justify-center py-8 text-xs font-mono text-amber-400 gap-2 animate-pulse">
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Searching YouTube creators...</span>
              </div>
            ) : availableForModal.length === 0 ? (
              <p className="text-xs font-mono text-on-surface-variant text-center py-6">
                {modalSearch.trim()
                  ? `No additional YouTube creators found for "${modalSearch}".`
                  : 'No additional creators available to add.'}
              </p>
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
                        <p className="text-[10px] font-mono text-on-surface-variant">
                          {creator.handle || creator.username || `@${creator.channelId || key}`}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm" className="text-xs">
                        <Plus className="w-3.5 h-3.5 mr-1" />
                        Add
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
