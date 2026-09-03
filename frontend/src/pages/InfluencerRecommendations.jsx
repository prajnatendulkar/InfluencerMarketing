import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Search,
  GitCompare,
  Sparkles,
  Check,
  Plus,
  Youtube,
  AlertTriangle,
  ExternalLink,
  ThumbsUp,
  MessageSquare,
  Eye,
  RefreshCw,
  Filter,
  RotateCcw,
  AlertCircle,
  ChevronDown,
} from 'lucide-react';
import { Input } from '../components/common/Input';
import { Select } from '../components/common/Select';
import { Button } from '../components/common/Button';
import { MatchScorePill } from '../components/common/MatchScorePill';
import { Avatar } from '../components/common/Avatar';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';
import { youtubeService } from '../services/youtubeService';
import { influencerService } from '../services/influencerService';
import { useToast } from '../contexts/ToastContext';
import { CREATOR_NICHES_GROUPED } from '../config/creatorNiches';

const PRODUCT_DOMAIN_OPTIONS = [
  { label: 'All Product Domains', value: 'All Domains' },
  { label: 'Food & Culinary', value: 'Food & Culinary' },
  { label: 'Food Reviews', value: 'Food Reviews' },
  { label: 'Cooking & Recipes', value: 'Cooking & Recipes' },
  { label: 'Baking', value: 'Baking' },
  { label: 'Restaurants', value: 'Restaurants' },
  { label: 'Nutrition', value: 'Nutrition' },
  { label: 'Fitness & Sports', value: 'Fitness & Sports' },
  { label: 'Gym & Workout', value: 'Gym & Workout' },
  { label: 'Sports', value: 'Sports' },
  { label: 'Outdoor & Adventure', value: 'Outdoor & Adventure' },
  { label: 'Health & Wellness', value: 'Health & Wellness' },
  { label: 'Yoga & Meditation', value: 'Yoga & Meditation' },
  { label: 'Mental Wellness', value: 'Mental Wellness' },
  { label: 'Healthy Living', value: 'Healthy Living' },
  { label: 'Beauty & Cosmetics', value: 'Beauty & Cosmetics' },
  { label: 'Skincare', value: 'Skincare' },
  { label: 'Makeup', value: 'Makeup' },
  { label: 'Haircare', value: 'Haircare' },
  { label: "Men's Grooming", value: "Men's Grooming" },
  { label: 'Fashion & Apparel', value: 'Fashion & Apparel' },
  { label: 'Streetwear', value: 'Streetwear' },
  { label: 'Luxury Fashion', value: 'Luxury Fashion' },
  { label: "Women's Fashion", value: "Women's Fashion" },
  { label: "Men's Fashion", value: "Men's Fashion" },
  { label: 'Jewelry & Accessories', value: 'Jewelry & Accessories' },
  { label: 'Technology & Gadgets', value: 'Technology & Gadgets' },
  { label: 'Consumer Electronics', value: 'Consumer Electronics' },
  { label: 'Software & SaaS', value: 'Software & SaaS' },
  { label: 'AI & Technology', value: 'AI & Technology' },
  { label: 'Mobile & Apps', value: 'Mobile & Apps' },
  { label: 'Gaming & Esports', value: 'Gaming & Esports' },
  { label: 'Travel & Tourism', value: 'Travel & Tourism' },
  { label: 'Automotive', value: 'Automotive' },
  { label: 'Business & Entrepreneurship', value: 'Business & Entrepreneurship' },
  { label: 'Finance & Investing', value: 'Finance & Investing' },
  { label: 'Marketing & Advertising', value: 'Marketing & Advertising' },
  { label: 'Real Estate', value: 'Real Estate' },
  { label: 'Career & Jobs', value: 'Career & Jobs' },
  { label: 'Education & Learning', value: 'Education & Learning' },
  { label: 'Science', value: 'Science' },
  { label: 'Knowledge', value: 'Knowledge' },
  { label: 'Lifestyle', value: 'Lifestyle' },
  { label: 'Parenting & Family', value: 'Parenting & Family' },
  { label: 'Pets & Animals', value: 'Pets & Animals' },
  { label: 'Home & Living', value: 'Home & Living' },
  { label: 'Interior Design', value: 'Interior Design' },
  { label: 'DIY & Crafts', value: 'DIY & Crafts' },
  { label: 'Music', value: 'Music' },
  { label: 'Entertainment', value: 'Entertainment' },
  { label: 'Movies & TV', value: 'Movies & TV' },
  { label: 'Comedy', value: 'Comedy' },
  { label: 'Books & Literature', value: 'Books & Literature' },
  { label: 'Photography', value: 'Photography' },
  { label: 'Art & Design', value: 'Art & Design' },
  { label: 'Personal Development', value: 'Personal Development' },
  { label: 'Motivation', value: 'Motivation' },
  { label: 'News & Current Affairs', value: 'News & Current Affairs' },
  { label: 'Luxury & Premium', value: 'Luxury & Premium' },
];

export const InfluencerRecommendations = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { success, error: toastError } = useToast();

  const [hasSearched, setHasSearched] = useState(false);
  const [youtubeCreators, setYoutubeCreators] = useState([]);
  const [selectedIds, setSelectedIds] = useState(location.state?.ids || []);

  const [search, setSearch] = useState('');
  const [platform, setPlatform] = useState('YouTube');
  const [productDomain, setProductDomain] = useState('All Domains');
  const [niche, setNiche] = useState('All Niches');

  const [loading, setLoading] = useState(false);
  const [loadMoreLoading, setLoadMoreLoading] = useState(false);
  const [apiError, setApiError] = useState(null);
  const [validationError, setValidationError] = useState(null);
  const [nextPageToken, setNextPageToken] = useState(null);

  const [inspectorModalOpen, setInspectorModalOpen] = useState(false);
  const [selectedYtCreator, setSelectedYtCreator] = useState(null);
  const [inspectorTab, setInspectorTab] = useState('videos');
  const [ytVideos, setYtVideos] = useState([]);
  const [ytComments, setYtComments] = useState([]);
  const [commentsNextPageToken, setCommentsNextPageToken] = useState(null);
  const [commentsDisabled, setCommentsDisabled] = useState(false);
  const [commentsMessage, setCommentsMessage] = useState('');
  const [inspectorLoading, setInspectorLoading] = useState(false);

  const handleProductDomainChange = (e) => {
    const newDomain = e.target.value;
    setProductDomain(newDomain);
    setValidationError(null);
  };

  const handleApplyFilters = async (e) => {
    if (e) e.preventDefault();
    setValidationError(null);
    setApiError(null);

    const trimmedSearch = search.trim();
    const isDomainSelected = productDomain !== 'All Domains' && productDomain !== 'All';
    const isNicheSelected = niche !== 'All Niches' && niche !== 'All';

    if (!trimmedSearch && !isDomainSelected && !isNicheSelected) {
      setValidationError('Enter a creator name, keyword, or select a specific filter to search.');
      return;
    }

    setLoading(true);
    setHasSearched(true);

    try {
      if (platform === 'YouTube' || platform === 'All') {
        const res = await youtubeService.getRecommendations({
          productDomain: isDomainSelected ? productDomain : '',
          niche: isNicheSelected ? niche : '',
          search: trimmedSearch,
        });

        setYoutubeCreators(res.creators || []);
        setNextPageToken(res.nextPageToken || null);
      } else {
        setYoutubeCreators([]);
        setNextPageToken(null);
      }
    } catch (ytErr) {
      console.error('YouTube API Search Error:', ytErr);
      const msg = typeof ytErr === 'string' ? ytErr : ytErr.message || 'Unable to retrieve YouTube creators right now.';
      setApiError(msg);
      setYoutubeCreators([]);
      setNextPageToken(null);
    } finally {
      setLoading(false);
    }
  };

  const handleLoadMore = async () => {
    if (!nextPageToken || loadMoreLoading) return;
    setLoadMoreLoading(true);

    const trimmedSearch = search.trim();
    const isDomainSelected = productDomain !== 'All Domains' && productDomain !== 'All';
    const isNicheSelected = niche !== 'All Niches' && niche !== 'All';

    try {
      const res = await youtubeService.getRecommendations({
        productDomain: isDomainSelected ? productDomain : '',
        niche: isNicheSelected ? niche : '',
        search: trimmedSearch,
        pageToken: nextPageToken,
      });

      const newCreators = res.creators || [];
      setYoutubeCreators((prev) => [...prev, ...newCreators]);
      setNextPageToken(res.nextPageToken || null);
    } catch (err) {
      toastError('Could not load more creators. Please try again.');
    } finally {
      setLoadMoreLoading(false);
    }
  };

  const handleClearFilters = () => {
    setSearch('');
    setPlatform('YouTube');
    setProductDomain('All Domains');
    setNiche('All Niches');
    setHasSearched(false);
    setYoutubeCreators([]);
    setApiError(null);
    setValidationError(null);
    setNextPageToken(null);
  };

  const toggleSelect = async (creator) => {
    const creatorId = creator._id || creator.id || creator.channelId;
    const isCurrentlySelected = selectedIds.includes(creatorId);

    if (isCurrentlySelected) {
      setSelectedIds((prev) => prev.filter((i) => i !== creatorId));
      try {
        if (creator._id || creator.id) {
          await influencerService.removeFromCompare(creator._id || creator.id);
        }
      } catch (e) { }
    } else {
      try {
        const savedDoc = await influencerService.addToCompare(creator);
        const savedId = savedDoc._id ? savedDoc._id.toString() : (savedDoc.id || creatorId);
        setSelectedIds((prev) => (prev.includes(savedId) ? prev : [...prev, savedId]));
        success(`Added ${creator.channelName || creator.name} to comparison list!`);
      } catch (err) {
        toastError(err.message || 'Could not save creator to compare list');
      }
    }
  };

  const handleCompareClick = () => {
    if (selectedIds.length < 2) {
      toastError('Select at least 2 creators to compare metrics');
      return;
    }
    navigate('/compare', { state: { ids: selectedIds } });
  };

  const openInspector = async (creator) => {
    setSelectedYtCreator(creator);
    setInspectorModalOpen(true);
    setInspectorTab('videos');
    setYtVideos(creator.recentVideos || []);
    setYtComments([]);
    setCommentsDisabled(false);
    setCommentsMessage('');
    setInspectorLoading(true);

    try {
      const vids = await youtubeService.getChannelVideos(creator.channelId, 10);
      setYtVideos(vids || []);
    } catch (err) {
      console.warn('Could not fetch channel videos:', err);
    } finally {
      setInspectorLoading(false);
    }
  };

  const loadChannelComments = async (pageTokenParam = null) => {
    if (!selectedYtCreator) return;
    setInspectorLoading(true);
    setCommentsDisabled(false);
    setCommentsMessage('');

    try {
      const res = await youtubeService.getChannelComments(selectedYtCreator.channelId, pageTokenParam, 15);
      if (res.commentsDisabled) {
        setCommentsDisabled(true);
        setCommentsMessage(res.message || 'Comments are disabled.');
        setYtComments([]);
      } else {
        setYtComments(pageTokenParam ? [...ytComments, ...(res.comments || [])] : res.comments || []);
        setCommentsNextPageToken(res.nextPageToken || null);
        if (!res.comments || res.comments.length === 0) {
          setCommentsMessage('No public comments available.');
        }
      }
    } catch (err) {
      console.warn('Could not fetch comments:', err);
      setCommentsDisabled(true);
      setCommentsMessage('Comments are unavailable.');
    } finally {
      setInspectorLoading(false);
    }
  };

  const formatNumber = (num) => {
    if (num === null || num === undefined) return 'N/A';
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-outline/20 pb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/15 border border-primary/30 text-xs font-mono text-primary mb-2">
            <Sparkles className="w-3 h-3" />
            <span>REAL YOUTUBE DATA API V3 & AI ENGINE</span>
          </div>
          <h1 className="text-3xl font-bold text-on-surface tracking-tight">AI Creators & Influencer Search</h1>
          <p className="text-sm text-on-surface-variant mt-1 font-mono">
            Discover real YouTube creators ranked by AI Engagement Tiers.
          </p>
        </div>
        {selectedIds.length > 0 && (
          <Button variant="secondary" onClick={handleCompareClick} className="shadow-lg">
            <GitCompare className="w-4 h-4 mr-2" />
            Compare {selectedIds.length} Selected
          </Button>
        )}
        {/* Inspector Modal */}
        <Modal
          isOpen={inspectorModalOpen}
          onClose={() => setInspectorModalOpen(false)}
          title={selectedYtCreator?.channelName || 'Inspector'}
          className="max-w-3xl"
        >
          <div className="space-y-4">
            <p className="font-bold">
              AI Engagement Tier: {selectedYtCreator?.aiEngagementTier || 'N/A'}
            </p>
            <p className="font-bold">
              Confidence: {selectedYtCreator?.aiConfidence ? `${Math.round(selectedYtCreator.aiConfidence * 100)}%` : 'N/A'}
            </p>
            {/* Additional inspector content such as videos and comments can be added here */}
          </div>
        </Modal>
      </div>

      {validationError && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 text-amber-200 flex items-center gap-3 text-xs font-mono backdrop-blur-md">
          <AlertCircle className="w-5 h-5 text-amber-400 shrink-0" />
          <p className="font-semibold">{validationError}</p>
        </div>
      )}

      {apiError && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 text-amber-200 flex items-start justify-between gap-3 text-xs font-mono backdrop-blur-md">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold uppercase text-amber-400 block mb-0.5">YouTube API Notice</span>
              <p>{apiError}</p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={handleApplyFilters} className="text-xs shrink-0">
            <RefreshCw className="w-3.5 h-3.5 mr-1" /> Retry
          </Button>
        </div>
      )}

      <form onSubmit={handleApplyFilters} className="bg-surface-container/70 border border-outline/25 rounded-3xl p-6 shadow-glass backdrop-blur-xl space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-mono text-on-surface-variant mb-1 uppercase font-semibold">Search Creator / Keyword</label>
            <Input icon={Search} placeholder="e.g. Cooking, Tech..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-mono text-on-surface-variant mb-1 uppercase font-semibold">Platform</label>
            <Select value={platform} onChange={(e) => setPlatform(e.target.value)} options={[{ label: 'YouTube (Official API)', value: 'YouTube' }]} />
          </div>
          <div>
            <label className="block text-xs font-mono text-on-surface-variant mb-1 uppercase font-semibold">Product Domain</label>
            <Select value={productDomain} onChange={handleProductDomainChange} options={PRODUCT_DOMAIN_OPTIONS} />
          </div>
          <div>
            <label className="block text-xs font-mono text-on-surface-variant mb-1 uppercase font-semibold">Creator Niche</label>
            <Select value={niche} onChange={(e) => setNiche(e.target.value)} options={CREATOR_NICHES_GROUPED} />
          </div>
        </div>
        <div className="flex justify-end gap-3 pt-2 border-t border-outline/10">
          <Button type="button" variant="ghost" size="sm" onClick={handleClearFilters}>
            <RotateCcw className="w-4 h-4 mr-1.5" /> Clear
          </Button>
          <Button type="submit" variant="primary" size="sm" loading={loading} className="px-6">
            <Filter className="w-4 h-4 mr-1.5" /> Apply Filters
          </Button>
        </div>
      </form>

      {hasSearched && !loading && youtubeCreators.length > 0 && (
        <>
          {(() => {
            const groups = { Nano: [], Micro: [], Macro: [] };
            youtubeCreators.forEach((creator) => {
              const type = creator.influencerType || (creator.subscribers < 10000 ? 'Nano' : creator.subscribers < 100000 ? 'Micro' : 'Macro');
              groups[type] = groups[type] || [];
              groups[type].push(creator);
            });

            const renderGroup = (type, creators) => {
              if (!creators || creators.length === 0) return null;
              const sorted = [...creators].sort((a, b) => {
                const aScore = Math.round((a.categoryConfidence || a.nicheConfidence || 0.88) * 100);
                const bScore = Math.round((b.categoryConfidence || b.nicheConfidence || 0.88) * 100);
                return bScore - aScore;
              });
              return (
                <div key={type} className="mb-8">
                  <h2 className="text-2xl font-bold mb-4 text-on-surface">{type} Influencers</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {sorted.map((creator) => {
                      const isSelected = selectedIds.includes(creator.id || creator.channelId);
                      const confidencePct = Math.round((creator.categoryConfidence || creator.nicheConfidence || 0.88) * 100);
                      return (
                        <div key={creator.id || creator.channelId} className={`group relative rounded-3xl bg-surface-container/70 border p-6 flex flex-col justify-between shadow-glass backdrop-blur-xl ${isSelected ? 'border-primary ring-1 ring-primary/40' : 'border-outline/20'}`}>
                          <div>
                            <div className="flex items-start justify-between gap-3 mb-4">
                              <div className="flex items-center gap-3">
                                <Avatar src={creator.thumbnail} name={creator.channelName} size="lg" verified />
                                <div>
                                  <h3 className="font-bold text-base text-on-surface line-clamp-1">{creator.channelName}</h3>
                                  <p className="text-xs font-mono text-on-surface-variant">{creator.username || creator.handle}</p>
                                </div>
                              </div>
                              <MatchScorePill score={confidencePct} />
                            </div>

                            <div className="grid grid-cols-3 gap-2 p-3 rounded-2xl bg-surface-container-high/40 border border-outline/10 text-xs font-mono mb-4">
                              <div>
                                <p className="text-on-surface-variant text-[10px] uppercase">Subscribers</p>
                                <p className="font-bold text-on-surface text-sm">{formatNumber(creator.subscribers)}</p>
                              </div>
                              <div>
                                <p className="text-on-surface-variant text-[10px] uppercase">Engagement Rate</p>
                                <p className="font-bold text-tertiary text-sm">{typeof creator.engagementRate === 'number' ? `${creator.engagementRate.toFixed(2)}%` : (creator.engagementRate || '0.0%')}</p>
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

                            {/* AI Engagement Badge */}
                            <div className="mb-4 p-3 rounded-2xl bg-primary/5 border border-primary/10 flex items-center justify-between">
                              <div>
                                <p className="text-[10px] font-mono text-primary font-bold uppercase tracking-wider">AI Engagement Tier</p>
                                <p className="text-sm font-bold text-on-surface">
                                  {creator.aiEngagementTier || "CALCULATING..."}
                                </p>
                              </div>
                              <div className="text-right">
                                <p className="text-[10px] font-mono text-on-surface-variant">Confidence</p>
                                <p className="text-xs font-bold text-primary">
                                  {creator.aiConfidence ? `${Math.round(creator.aiConfidence * 100)}%` : "N/A"}
                                </p>
                              </div>
                            </div>

                            {/* Comment Sentiment */}
                            <div className="mb-4 p-3 rounded-2xl bg-surface-container-high/40 border border-outline/10 text-xs font-mono">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-[10px] uppercase font-bold text-on-surface-variant tracking-wider">Comment Sentiment</span>
                                {creator.sentiment ? (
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
                                ) : (
                                  <span className="text-on-surface-variant text-[11px] font-semibold">Unavailable</span>
                                )}
                              </div>

                              <div className="grid grid-cols-3 gap-1 text-[11px]">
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
                            </div>
                          </div>

                          <div className="flex items-center gap-2 pt-2 border-t border-outline/10">
                            <Button variant={isSelected ? 'secondary' : 'outline'} size="sm" onClick={() => toggleSelect(creator)} className="flex-1">
                              {isSelected ? <Check className="w-4 h-4 mr-1" /> : <Plus className="w-4 h-4 mr-1" />}
                              {isSelected ? 'Selected' : 'Compare'}
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => openInspector(creator)}>
                              <Eye className="w-4 h-4 mr-1" /> Inspect
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            };

            return (
              <>
                {['Nano', 'Micro', 'Macro'].map((type) => renderGroup(type, groups[type]))}
              </>
            );
          })()}
        </>
      )}

      {/* Inspector Modal */}
      <Modal
        isOpen={inspectorModalOpen}
        onClose={() => setInspectorModalOpen(false)}
        title={selectedYtCreator?.channelName || 'Inspector'}
        className="max-w-3xl"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-4 text-center font-mono">
            <div className="p-3 bg-surface-container-high/40 rounded-xl">
              <p className="text-xs text-on-surface-variant uppercase font-semibold">AI Engagement Tier</p>
              <p className="text-base font-bold text-on-surface mt-1">{selectedYtCreator?.aiEngagementTier || 'N/A'}</p>
            </div>
            <div className="p-3 bg-surface-container-high/40 rounded-xl">
              <p className="text-xs text-on-surface-variant uppercase font-semibold">Tier Confidence</p>
              <p className="text-base font-bold text-primary mt-1">
                {selectedYtCreator?.aiConfidence ? `${Math.round(selectedYtCreator.aiConfidence * 100)}%` : 'N/A'}
              </p>
            </div>
            <div className="p-3 bg-surface-container-high/40 rounded-xl">
              <p className="text-xs text-on-surface-variant uppercase font-semibold">Authenticity Score</p>
              <p className="text-base font-bold text-tertiary mt-1">
                {typeof selectedYtCreator?.authenticityScore === 'number'
                  ? `${selectedYtCreator.authenticityScore.toFixed(1)}%`
                  : (selectedYtCreator?.authenticityScore || 'N/A')}
              </p>
            </div>
          </div>

          {/* Comment Sentiment Summary in Modal */}
          <div className="p-4 bg-surface-container-high/40 rounded-xl font-mono text-xs space-y-2">
            <div className="flex items-center justify-between border-b border-outline/10 pb-2">
              <span className="text-on-surface-variant uppercase font-bold text-[11px] tracking-wider">Comment Sentiment Analysis</span>
              <span className={`font-bold ${
                selectedYtCreator?.sentiment === 'POSITIVE' ? 'text-emerald-400' :
                selectedYtCreator?.sentiment === 'NEUTRAL' ? 'text-amber-400' :
                selectedYtCreator?.sentiment === 'NEGATIVE' ? 'text-rose-400' : 'text-on-surface-variant'
              }`}>
                {selectedYtCreator?.sentiment || 'N/A'}
                {typeof selectedYtCreator?.sentimentConfidence === 'number'
                  ? ` (${Math.round(selectedYtCreator.sentimentConfidence * 100)}%)`
                  : ''}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center pt-1">
              <div>
                <p className="text-[10px] text-on-surface-variant uppercase">Positive</p>
                <p className="font-bold text-emerald-400 text-sm">
                  {typeof selectedYtCreator?.positivePercentage === 'number' ? `${selectedYtCreator.positivePercentage.toFixed(1)}%` : 'N/A'}
                </p>
              </div>
              <div>
                <p className="text-[10px] text-on-surface-variant uppercase">Neutral</p>
                <p className="font-bold text-amber-400 text-sm">
                  {typeof selectedYtCreator?.neutralPercentage === 'number' ? `${selectedYtCreator.neutralPercentage.toFixed(1)}%` : 'N/A'}
                </p>
              </div>
              <div>
                <p className="text-[10px] text-on-surface-variant uppercase">Negative</p>
                <p className="font-bold text-rose-400 text-sm">
                  {typeof selectedYtCreator?.negativePercentage === 'number' ? `${selectedYtCreator.negativePercentage.toFixed(1)}%` : 'N/A'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};