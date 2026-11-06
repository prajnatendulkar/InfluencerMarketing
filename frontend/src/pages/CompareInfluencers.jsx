import React, { useState, useEffect, useCallback } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import {
  GitCompare,
  Plus,
  UserMinus,
  RotateCcw,
  ArrowLeft,
  Search,
  Rocket,
  Sparkles,
  RefreshCw,
  Eye,
  Youtube,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  ThumbsUp,
  Play,
  Check,
} from 'lucide-react';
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

export const CompareInfluencers = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { success, warning: toastWarning, error: toastError } = useToast();

  const [comparedCreators, setComparedCreators] = useState([]);
  const [removedCreators, setRemovedCreators] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCampaign, setActiveCampaign] = useState(null);

  // Modal state for adding creators
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [allCampaigns, setAllCampaigns] = useState([]);
  const [campaignsLoading, setCampaignsLoading] = useState(true);
  const [selectedCampaignId, setSelectedCampaignId] = useState('');

  // Open add modal when URL has ?add=true (used by detail page shortcut)
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('add') === 'true') {
      setIsAddModalOpen(true);
    }
  }, [location.search]);
  const [modalSearch, setModalSearch] = useState('');
  const [modalSearchResults, setModalSearchResults] = useState([]);
  const [isSearchingModal, setIsSearchingModal] = useState(false);

  // Analysis state
  const [isAnalyzingSentiment, setIsAnalyzingSentiment] = useState(false);
  const [selectedDetailKeys, setSelectedDetailKeys] = useState([]);

  // Top 4 YouTube Videos independent state per creator:
  // keyed by stable creator ID: { [creatorKey]: { isOpen: boolean, loading: boolean, error: string | null, videos: Array } }
  const [videoStates, setVideoStates] = useState({});

  const getCreatorKey = useCallback((creator) => {
    return creator?._id || creator?.id || creator?.channelId || creator?.platformId || String(creator?.name || '');
  }, []);

  const formatMetric = (val) => {
    if (val === null || val === undefined || val === '' || isNaN(Number(val))) return 'N/A';
    const num = Number(val);
    if (num >= 1000000000) return `${(num / 1000000000).toFixed(1)}B`;
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toLocaleString();
  };

  const formatEngagement = (creator) => {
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
    return '0.00%';
  };

  // Sync selectedDetailKeys with comparedCreators
  useEffect(() => {
    if (comparedCreators && comparedCreators.length > 0) {
      setSelectedDetailKeys(comparedCreators.map((c) => getCreatorKey(c)));
    } else {
      setSelectedDetailKeys([]);
    }
  }, [comparedCreators, getCreatorKey]);

  // Load creators from router state, campaignId, or comparison store
  // Report generation state




  const generateReport = async () => {
    if (!activeCampaign) {
      toastWarning('No campaign associated with this comparison. Please select or create a campaign first.');
      return;
    }
    setIsReportLoading(true);
    setReportError(null);
    try {
      // All required data is already loaded in activeCampaign and comparedCreators
      setReport({ campaign: activeCampaign, creators: comparedCreators });
      success('Report generated successfully');
    } catch (err) {
      console.error(err);
      setReportError(err.message || 'Failed to generate report');
      toastError('Report generation failed');
    } finally {
      setIsReportLoading(false);
    }
  };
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
            const campaignCreators =
              cmp.selectedCreators && cmp.selectedCreators.length > 0
                ? cmp.selectedCreators
                : cmp.creatorSnapshots || [];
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

        // Requirement 7: Start with NO creators pre-selected (empty selection state) and nothing restored from storage
        setComparedCreators([]);
      } catch (err) {
        console.warn('[Compare Engine] Error initializing compared creators:', err);
        setComparedCreators([]);
      } finally {
        setLoading(false);
      }
    };

    fetchComparedData();
  }, [location.search, location.state]);

  // Search modal effect
  useEffect(() => {
    if (!isAddModalOpen) return;

    const timer = setTimeout(async () => {
      const queryTerm =
        modalSearch.trim() ||
        (activeCampaign?.productDomain ? `${activeCampaign.productDomain} creator` : 'popular youtube creator');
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

  // Toggle Top 4 Videos for a specific creator independently
  const handleToggleVideos = async (creator) => {
    const key = getCreatorKey(creator);


    const current = videoStates[key] || { isOpen: false, loading: false, error: null, videos: [] };

    // If currently open, simply close it
    if (current.isOpen) {
      setVideoStates((prev) => ({
        ...prev,
        [key]: { ...prev[key], isOpen: false },
      }));
      return;
    }

    // If videos are already cached, just open
    if (current.videos && current.videos.length > 0) {
      setVideoStates((prev) => ({
        ...prev,
        [key]: { ...prev[key], isOpen: true, error: null },
      }));
      return;
    }

    const rawId = creator.channelId || creator.platformId || creator.id || creator._id;
    const channelId = typeof rawId === 'string' && /^UC[a-zA-Z0-9_-]{22}$/.test(rawId) ? rawId : '';
    const creatorName = creator.name || creator.channelName || creator.creatorName || '';

    // Fetch videos for this creator
    if (!channelId && !creatorName) {
      setVideoStates((prev) => ({
        ...prev,
        [key]: { isOpen: true, loading: false, error: 'No videos found', videos: [] },
      }));
      return;
    }

    setVideoStates((prev) => ({
      ...prev,
      [key]: { isOpen: true, loading: true, error: null, videos: [] },
    }));

    try {
      // Fetch channel videos via existing youtubeService with creatorName fallback
      const rawVideos = await youtubeService.getChannelVideos(channelId || 'search', 10, creatorName);
      const videoList = Array.isArray(rawVideos) ? rawVideos : rawVideos.videos || [];

      // Sort by viewCount / views descending to pick the Top 4 YouTube videos
      const sortedVideos = [...videoList].sort((a, b) => {
        const viewsA = Number(a.views ?? a.viewCount ?? 0) || 0;
        const viewsB = Number(b.views ?? b.viewCount ?? 0) || 0;
        return viewsB - viewsA;
      });

      const top4 = sortedVideos.slice(0, 4);

      if (top4.length === 0) {
        setVideoStates((prev) => ({
          ...prev,
          [key]: { isOpen: true, loading: false, error: 'No videos found', videos: [] },
        }));
      } else {
        setVideoStates((prev) => ({
          ...prev,
          [key]: { isOpen: true, loading: false, error: null, videos: top4 },
        }));
      }
    } catch (err) {
      console.warn(`[Top 4 Videos] Error fetching videos for ${channelId || creatorName}:`, err);
      setVideoStates((prev) => ({
        ...prev,
        [key]: {
          isOpen: true,
          loading: false,
          error: 'No videos found',
          videos: [],
        },
      }));
    }
  };

  // Sentiment Analysis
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
            sentimentError: 'Comments are disabled or unavailable for this channel.',
          };
        }
      })
    );

    setIsAnalyzingSentiment(false);
    success('Comment sentiment analysis completed for compared creators.');
  };

  // Authenticity Analysis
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
      toastError('Could not calculate authenticity.');
    } finally {
      setIsAnalyzingSentiment(false);
    }
  };

  // Remove a creator from active comparison
  const removeCreator = async (creator) => {
    const key = getCreatorKey(creator);
    try {
      if (creator._id) {
        await influencerService.removeFromCompare(creator._id).catch(() => {});
      }
      setComparedCreators((prev) => prev.filter((c) => getCreatorKey(c) !== key));
      setRemovedCreators((prev) => {
        if (prev.some((c) => getCreatorKey(c) === key)) return prev;
        return [...prev, creator];
      });
      success(`Removed ${creator.name || creator.channelName || 'Creator'} from comparison.`);
    } catch (err) {
      toastError('Could not remove creator');
    }
  };

  // Add back a removed creator
  const addBackCreator = async (creator) => {
    const key = getCreatorKey(creator);
    try {
      if (creator._id) {
        await influencerService.addBackToCompare(creator._id).catch(() => {});
      }
      setRemovedCreators((prev) => prev.filter((c) => getCreatorKey(c) !== key));
      setComparedCreators((prev) => {
        if (prev.some((c) => getCreatorKey(c) === key)) return prev;
        return [...prev, creator];
      });
      success(`Restored ${creator.name || creator.channelName || 'Creator'} to comparison!`);
    } catch (err) {
      toastError('Could not restore creator');
    }
  };

  // Add a new creator from the search modal (supports 2, 3, 4, 5+ creators)
  const handleAddCreatorSelection = async (creator) => {
    const key = getCreatorKey(creator);
    const isAlreadyActive = comparedCreators.some((c) => getCreatorKey(c) === key);

    if (isAlreadyActive) {
      toastWarning(`Creator '${creator.name || creator.channelName}' is already in comparison.`);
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
    success(`Added ${formattedCreator.name || formattedCreator.channelName} to comparison.`);
  };

  const handleProceedToDashboard = () => {
    if (comparedCreators.length === 0) {
      toastError('Please keep at least 1 creator in comparison.');
      return;
    }
    success('Comparison complete! Redirecting to Dashboard.');
    navigate('/dashboard');
  };

  const toggleDetailSelection = (creator) => {
    const key = getCreatorKey(creator);
    if (selectedDetailKeys.includes(key)) {
      setSelectedDetailKeys((prev) => prev.filter((k) => k !== key));
    } else {
      setSelectedDetailKeys((prev) => [...prev, key]);
    }
  };

  const handleViewInfluencerInformation = () => {
    const selectedCreatorsForDetail = comparedCreators.filter((c) => {
      const key = getCreatorKey(c);
      return selectedDetailKeys.includes(key);
    });

    if (selectedCreatorsForDetail.length === 0) {
      toastWarning('Please select at least 1 creator to view detailed profile.');
      return;
    }

    const first = selectedCreatorsForDetail[0];
    const targetId = getCreatorKey(first);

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

  // Build dynamic radar data across any number of compared creators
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

      const eng =
        typeof c.engagementRate === 'number'
          ? c.engagementRate
          : typeof c.engagementRate === 'string'
          ? parseFloat(c.engagementRate)
          : null;

      if (subs > maxSubs) maxSubs = subs;
      if (views > maxViews) maxViews = views;
      if (likes > maxLikes) maxLikes = likes;
      if (comments > maxComments) maxComments = comments;
      if (eng && eng > maxEngagement) maxEngagement = eng;

      if (typeof c.matchScore === 'number') hasMatchScore = true;
      if (typeof c.authenticityScore === 'number') hasAuthScore = true;

      return {
        name,
        subs,
        views,
        likes,
        comments,
        eng,
        matchScore: c.matchScore,
        authScore: c.authenticityScore,
      };
    });

    const metrics = [
      {
        metric: 'Subscribers',
        ...Object.fromEntries(
          creatorMetrics.map((cm) => [cm.name, maxSubs > 0 ? Math.round((cm.subs / maxSubs) * 100) : 0])
        ),
      },
      {
        metric: 'Avg Views',
        ...Object.fromEntries(
          creatorMetrics.map((cm) => [cm.name, maxViews > 0 ? Math.round((cm.views / maxViews) * 100) : 0])
        ),
      },
      {
        metric: 'Avg Likes',
        ...Object.fromEntries(
          creatorMetrics.map((cm) => [cm.name, maxLikes > 0 ? Math.round((cm.likes / maxLikes) * 100) : 0])
        ),
      },
      {
        metric: 'Avg Comments',
        ...Object.fromEntries(
          creatorMetrics.map((cm) => [cm.name, maxComments > 0 ? Math.round((cm.comments / maxComments) * 100) : 0])
        ),
      },
      {
        metric: 'Engagement Rate',
        ...Object.fromEntries(
          creatorMetrics.map((cm) => [
            cm.name,
            maxEngagement > 0 && cm.eng !== null ? Math.round((cm.eng / maxEngagement) * 100) : 0,
          ])
        ),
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
    <div className="space-y-8 pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-outline/20 pb-6">
        <div>
          <Link
            to="/recommendations"
            className="inline-flex items-center gap-2 text-xs font-mono text-on-surface-variant hover:text-primary transition-colors mb-2"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Creator Recommendations
          </Link>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-secondary uppercase font-semibold">Side-by-Side Analysis</span>
            <GitCompare className="w-4 h-4 text-primary" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-on-surface mt-1">Compare Selected Creators</h1>
          <p className="text-xs font-mono text-on-surface-variant mt-1">
            Comparing <span className="font-bold text-primary">{comparedCreators.length}</span> creator
            {comparedCreators.length !== 1 ? 's' : ''} across real metrics, authenticity, and top video performance.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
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
            {isAnalyzingSentiment ? 'Analyzing...' : 'Analyze Authenticity'}
          </Button>

          <Button
            variant="outline"
            icon={Plus}
            onClick={() => setIsAddModalOpen(true)}
            className="border-primary/40 text-primary hover:bg-primary/10"
          >
            Add Creator to Compare
          </Button>

          <Button variant="primary" icon={Rocket} onClick={handleProceedToDashboard} className="shadow-glow-primary">
            Complete & Dashboard
          </Button>
        </div>
      </div>

      {loading && (
        <div className="h-64 rounded-3xl bg-surface-container/40 border border-outline/10 animate-pulse flex items-center justify-center font-mono text-xs text-on-surface-variant">
          Loading creator comparison matrix...
        </div>
      )}

      {!loading && comparedCreators.length === 0 && (
        <div className="text-center py-16 bg-surface-container/40 border border-outline/20 rounded-3xl p-8 backdrop-blur-md max-w-xl mx-auto space-y-4">
          <GitCompare className="w-12 h-12 text-primary mx-auto opacity-80" />
          <h3 className="text-xl font-bold text-on-surface">No Creators Selected for Comparison</h3>
          <p className="text-xs font-mono text-on-surface-variant">
            Select 2 or more creators from Creator Recommendations or click below to search and add creators.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Button variant="primary" onClick={() => navigate('/recommendations')}>
              Go to Creator Search
            </Button>
            <Button variant="outline" icon={Plus} onClick={() => setIsAddModalOpen(true)}>
              Search & Add Creator
            </Button>
          </div>
        </div>
      )}

      {!loading && comparedCreators.length > 0 && (
        <>
          {/* Detail Selection Bar */}
          <div className="glass-card rounded-2xl p-4 border border-outline/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs font-mono">
            <div className="flex items-center gap-3">
              <Eye className="w-4 h-4 text-primary shrink-0" />
              <div>
                <span className="font-bold text-on-surface">Inspect Creator Profiles</span>
                <span className="text-on-surface-variant ml-2">
                  ({selectedDetailKeys.length} of {comparedCreators.length} selected)
                </span>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              icon={Eye}
              onClick={handleViewInfluencerInformation}
              disabled={selectedDetailKeys.length === 0}
              className="text-xs shrink-0"
            >
              View Full Profile
            </Button>
          </div>

          {/* Responsive Creator Cards Grid - items-start ensures independent card height */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 items-start">
            {comparedCreators.map((creator) => {
              const key = getCreatorKey(creator);
              const isDetailSelected = selectedDetailKeys.includes(key);
              const vState = videoStates[key] || { isOpen: false, loading: false, error: null, videos: [] };

              return (
                <div
                  key={key}
                  className="rounded-3xl bg-surface-container/70 border border-outline/20 p-5 shadow-glass backdrop-blur-xl transition-all duration-200 hover:border-primary/40 flex flex-col justify-between"
                  style={{ minHeight: 'fit-content' }}
                >
                  <div className="space-y-4">
                    {/* Card Header */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3 min-w-0">
                        <Avatar
                          src={creator.avatar || creator.thumbnail}
                          name={creator.name || creator.channelName || creator.creatorName}
                          size="md"
                          verified
                        />
                        <div className="min-w-0">
                          <h3 className="font-bold text-sm text-on-surface truncate">
                            {creator.name || creator.channelName || creator.creatorName}
                          </h3>
                          <p className="text-[11px] font-mono text-on-surface-variant truncate">
                            {creator.handle || `@${creator.channelId || key}`}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {typeof creator.matchScore === 'number' && (
                          <MatchScorePill score={creator.matchScore} />
                        )}
                        <input
                          type="checkbox"
                          checked={isDetailSelected}
                          onChange={() => toggleDetailSelection(creator)}
                          title="Select to view profile"
                          className="w-4 h-4 rounded border-outline/30 text-primary focus:ring-primary accent-primary cursor-pointer shrink-0"
                        />
                      </div>
                    </div>

                    {/* Niche / Platform Badges */}
                    <div className="flex flex-wrap gap-1.5">
                      <Badge variant="primary" className="text-[10px] font-mono py-0.5 px-2">
                        {creator.platform || 'YouTube'}
                      </Badge>
                      <Badge variant="surface" className="text-[10px] font-mono py-0.5 px-2 truncate max-w-[140px]">
                        {creator.niche || activeCampaign?.creatorNiche || 'General'}
                      </Badge>
                      {(creator.productDomain || activeCampaign?.productDomain) && (
                        <Badge variant="outline" className="text-[10px] font-mono py-0.5 px-2 text-secondary truncate max-w-[140px]">
                          {creator.productDomain || activeCampaign?.productDomain}
                        </Badge>
                      )}
                    </div>

                    {/* Creator Metrics Grid */}
                    <div className="grid grid-cols-2 gap-2 p-3 rounded-2xl bg-surface-container-high/40 border border-outline/10 text-xs font-mono">
                      <div>
                        <p className="text-on-surface-variant text-[10px] uppercase tracking-wider">Subscribers</p>
                        <p className="font-bold text-on-surface text-sm">
                          {formatMetric(creator.subscribers || creator.followersCount || creator.followers)}
                        </p>
                      </div>

                      <div>
                        <p className="text-on-surface-variant text-[10px] uppercase tracking-wider">Engagement Rate</p>
                        <p className="font-bold text-tertiary text-sm">{formatEngagement(creator)}</p>
                      </div>

                      <div>
                        <p className="text-on-surface-variant text-[10px] uppercase tracking-wider">Avg Views</p>
                        <p className="font-bold text-on-surface text-sm">{formatMetric(creator.averageViews)}</p>
                      </div>

                      <div>
                        <p className="text-on-surface-variant text-[10px] uppercase tracking-wider">Avg Likes</p>
                        <p className="font-bold text-on-surface text-sm">{formatMetric(creator.averageLikes)}</p>
                      </div>

                      <div className="col-span-2 pt-1 border-t border-outline/10 flex items-center justify-between">
                        <span className="text-on-surface-variant text-[10px] uppercase tracking-wider">Authenticity</span>
                        <span className="font-bold text-primary text-xs">
                          {typeof creator.authenticityScore === 'number'
                            ? `${creator.authenticityScore.toFixed(1)}%`
                            : creator.authenticityScore || 'N/A'}
                        </span>
                      </div>
                    </div>

                    {/* Sentiment Analysis Display (if analyzed) */}
                    {creator.sentimentAnalyzed && (
                      <div className="p-3 rounded-2xl bg-surface-container-high/40 border border-outline/10 text-xs font-mono space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] uppercase font-bold text-on-surface-variant">Comment Sentiment</span>
                          {creator.sentimentError ? (
                            <span className="text-amber-400 text-[10px]">Unavailable</span>
                          ) : (
                            <span
                              className={`font-bold text-xs ${
                                creator.sentiment === 'POSITIVE'
                                  ? 'text-emerald-400'
                                  : creator.sentiment === 'NEUTRAL'
                                  ? 'text-amber-400'
                                  : 'text-rose-400'
                              }`}
                            >
                              {creator.sentiment}
                            </span>
                          )}
                        </div>

                        {!creator.sentimentError && (
                          <div className="grid grid-cols-3 gap-1 text-[10px] text-center pt-1 border-t border-outline/10">
                            <div>
                              <span className="text-on-surface-variant block">Positive</span>
                              <span className="font-bold text-emerald-400">
                                {typeof creator.positivePercentage === 'number'
                                  ? `${creator.positivePercentage.toFixed(0)}%`
                                  : 'N/A'}
                              </span>
                            </div>
                            <div>
                              <span className="text-on-surface-variant block">Neutral</span>
                              <span className="font-bold text-amber-400">
                                {typeof creator.neutralPercentage === 'number'
                                  ? `${creator.neutralPercentage.toFixed(0)}%`
                                  : 'N/A'}
                              </span>
                            </div>
                            <div>
                              <span className="text-on-surface-variant block">Negative</span>
                              <span className="font-bold text-rose-400">
                                {typeof creator.negativePercentage === 'number'
                                  ? `${creator.negativePercentage.toFixed(0)}%`
                                  : 'N/A'}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* View Top 4 Videos Button */}
                    <div>
                      <button
                        type="button"
                        onClick={() => handleToggleVideos(creator)}
                        className={`w-full flex items-center justify-between px-3 py-2.5 rounded-2xl border text-xs font-mono font-medium transition-all ${
                          vState.isOpen
                            ? 'bg-primary/15 border-primary text-primary'
                            : 'bg-surface-container-high/60 border-outline/20 text-on-surface hover:border-primary/40 hover:bg-surface-container-high'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <Youtube className="w-4 h-4 text-rose-500 shrink-0" />
                          <span>{vState.isOpen ? 'Hide Top 4 Videos' : 'View Top 4 Videos'}</span>
                        </div>
                        {vState.isOpen ? (
                          <ChevronUp className="w-4 h-4 text-primary shrink-0" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-on-surface-variant shrink-0" />
                        )}
                      </button>

                      {/* Independent Top 4 Videos Expanded List */}
                      {vState.isOpen && (
                        <div className="mt-3 space-y-2.5 border-t border-outline/10 pt-3">
                          {vState.loading && (
                            <div className="flex items-center justify-center py-6 text-xs font-mono text-amber-400 gap-2 animate-pulse">
                              <RefreshCw className="w-4 h-4 animate-spin" />
                              <span>Loading top YouTube videos...</span>
                            </div>
                          )}

                          {vState.error && !vState.loading && (
                            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-[11px] font-mono">
                              {vState.error}
                            </div>
                          )}

                          {!vState.loading && !vState.error && vState.videos && vState.videos.length > 0 && (
                            <div className="space-y-2">
                              <span className="text-[10px] font-mono text-on-surface-variant uppercase tracking-wider block font-semibold">
                                Top YouTube Videos
                              </span>
                              {vState.videos.map((vid, idx) => {
                                const videoKey = vid.videoId || vid.id || `vid_${idx}`;
                                const videoLink =
                                  vid.videoUrl ||
                                  (vid.videoId ? `https://www.youtube.com/watch?v=${vid.videoId}` : null);

                                return (
                                  <div
                                    key={videoKey}
                                    className="p-2.5 rounded-2xl bg-surface-container-high/50 border border-outline/10 hover:border-primary/30 transition-all flex flex-col gap-2"
                                  >
                                    <div className="flex items-start gap-2.5">
                                      {vid.thumbnail ? (
                                        <div className="relative w-20 h-12 rounded-lg overflow-hidden shrink-0 bg-surface-container">
                                          <img
                                            src={vid.thumbnail}
                                            alt={vid.title || 'Video thumbnail'}
                                            className="w-full h-full object-cover"
                                            loading="lazy"
                                          />
                                          <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                                            <Play className="w-4 h-4 text-white drop-shadow" />
                                          </div>
                                        </div>
                                      ) : (
                                        <div className="w-20 h-12 rounded-lg bg-surface-container flex items-center justify-center shrink-0">
                                          <Youtube className="w-5 h-5 text-rose-500 opacity-60" />
                                        </div>
                                      )}

                                      <div className="min-w-0 flex-1">
                                        <h4
                                          className="text-xs font-semibold text-on-surface line-clamp-2 leading-tight"
                                          title={vid.title}
                                        >
                                          {vid.title || 'Untitled Video'}
                                        </h4>
                                        <div className="flex items-center gap-3 text-[10px] font-mono text-on-surface-variant mt-1">
                                          <span>Views: {formatMetric(vid.views ?? vid.viewCount ?? 0)}</span>
                                          {(vid.likes || vid.likeCount) && (
                                            <span>Likes: {formatMetric(vid.likes ?? vid.likeCount ?? 0)}</span>
                                          )}
                                        </div>
                                      </div>
                                    </div>

                                    {videoLink && (
                                      <a
                                        href={videoLink}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center justify-end gap-1 text-[10px] font-mono text-primary hover:text-primary/80 transition-colors pt-1 border-t border-outline/10 self-end"
                                      >
                                        <span>Watch on YouTube</span>
                                        <ExternalLink className="w-3 h-3" />
                                      </a>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Card Action Footer */}
                  <div className="pt-3 mt-4 border-t border-outline/10 flex items-center justify-between">
                    <span className="text-[10px] font-mono text-on-surface-variant">Active in comparison</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeCreator(creator)}
                      className="text-rose-400 hover:text-rose-300 text-xs px-2 py-1"
                    >
                      <UserMinus className="w-3.5 h-3.5 mr-1" />
                      Remove
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Dynamic Radar Performance Chart across all compared creators */}
          <div className="mt-8">
            <RadarChartCard
              data={radarData}
              title="Comparative Performance Footprint"
              subtitle={`Normalized Relative Footprint (0–100) across ${comparedCreators.length} Creators`}
              influencers={comparedCreators}
            />
          </div>
        </>
      )}

      {/* Removed Creators Section */}
      {removedCreators.length > 0 && (
        <div className="pt-8 border-t border-outline/20 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-mono uppercase tracking-wider text-on-surface-variant font-semibold">
              Removed Creators ({removedCreators.length})
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {removedCreators.map((c) => (
              <div
                key={getCreatorKey(c)}
                className="flex items-center justify-between p-3 rounded-2xl bg-surface-container/40 border border-outline/10 text-xs font-mono"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar src={c.avatar || c.thumbnail} name={c.name || c.channelName || c.creatorName} size="sm" />
                  <div className="min-w-0">
                    <p className="font-bold text-on-surface truncate">{c.name || c.channelName || c.creatorName}</p>
                    <p className="text-[10px] text-on-surface-variant truncate">{c.handle || `@${c.channelId}`}</p>
                  </div>
                </div>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => addBackCreator(c)}
                  className="text-primary hover:text-primary/80 shrink-0 text-xs"
                >
                  <RotateCcw className="w-3.5 h-3.5 mr-1" />
                  Add Back
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add Creator to Compare Modal (supports adding 2, 3, 4, 5+ creators) */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add Creator to Compare"
        maxWidth="max-w-2xl"
      >
        <div className="space-y-4">
          <Input
            icon={Search}
            placeholder="Search YouTube creators (e.g. MrBeast, Marques Brownlee, Gordon Ramsay)..."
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
                  : 'Type a name or keyword above to search YouTube creators.'}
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
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar
                        src={creator.avatar || creator.thumbnail}
                        name={creator.name || creator.channelName}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <h4 className="font-bold text-xs text-on-surface truncate">
                          {creator.name || creator.channelName}
                        </h4>
                        <p className="text-[10px] font-mono text-on-surface-variant truncate">
                          {creator.handle || creator.username || `@${creator.channelId || key}`}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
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

export default CompareInfluencers;
