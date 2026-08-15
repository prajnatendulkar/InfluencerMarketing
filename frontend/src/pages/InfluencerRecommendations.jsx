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

  // Results State (NO automatic fetching on mount)
  const [hasSearched, setHasSearched] = useState(false);
  const [youtubeCreators, setYoutubeCreators] = useState([]);
  const [selectedIds, setSelectedIds] = useState(location.state?.ids || []);

  // Local Form Input States
  const [search, setSearch] = useState('');
  const [platform, setPlatform] = useState('YouTube');
  const [productDomain, setProductDomain] = useState('All Domains');
  const [niche, setNiche] = useState('All Niches');

  // Async & UI States
  const [loading, setLoading] = useState(false);
  const [loadMoreLoading, setLoadMoreLoading] = useState(false);
  const [apiError, setApiError] = useState(null);
  const [validationError, setValidationError] = useState(null);
  const [nextPageToken, setNextPageToken] = useState(null);

  // Inspector Modal State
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

  // EXPLICIT ACTION HANDLER: Triggered ONLY when user clicks Apply Filters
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
      const msg =
        typeof ytErr === 'string'
          ? ytErr
          : ytErr.message || 'Unable to retrieve YouTube creators right now. Please try again.';
      setApiError(msg);
      setYoutubeCreators([]);
      setNextPageToken(null);
    } finally {
      setLoading(false);
    }
  };

  // EXPLICIT ACTION HANDLER: Load More (Paginated Requests)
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

  // EXPLICIT ACTION HANDLER: Clear Filters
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
      console.warn('Could not fetch channel videos for inspector:', err);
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
        setCommentsMessage(res.message || 'Comments are disabled for this YouTube channel or content.');
        setYtComments([]);
      } else {
        setYtComments(pageTokenParam ? [...ytComments, ...(res.comments || [])] : res.comments || []);
        setCommentsNextPageToken(res.nextPageToken || null);
        if (!res.comments || res.comments.length === 0) {
          setCommentsMessage('No public comments available for this channel.');
        }
      }
    } catch (err) {
      console.warn('Could not fetch channel comments:', err);
      setCommentsDisabled(true);
      setCommentsMessage('Comments are unavailable for this content.');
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
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-outline/20 pb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/15 border border-primary/30 text-xs font-mono text-primary mb-2">
            <Sparkles className="w-3 h-3" />
            <span>REAL YOUTUBE DATA API V3 & NICHE ENGINE</span>
          </div>
          <h1 className="text-3xl font-bold text-on-surface tracking-tight">AI Creators & Influencer Search</h1>
          <p className="text-sm text-on-surface-variant mt-1 font-mono">
            Discover real YouTube creators filtered by Product Domain, Niche & Live Metrics
          </p>
        </div>

        {selectedIds.length > 0 && (
          <Button variant="secondary" onClick={handleCompareClick} className="shadow-lg">
            <GitCompare className="w-4 h-4 mr-2" />
            Compare {selectedIds.length} Selected
          </Button>
        )}
      </div>

      {/* Validation Warning Alert */}
      {validationError && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 text-amber-200 flex items-center gap-3 text-xs font-mono backdrop-blur-md">
          <AlertCircle className="w-5 h-5 text-amber-400 shrink-0" />
          <p className="font-semibold">{validationError}</p>
        </div>
      )}

      {/* API Notice / Error Banner */}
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
            <RefreshCw className="w-3.5 h-3.5 mr-1" /> Retry Search
          </Button>
        </div>
      )}

      {/* Filter Control Box */}
      <form onSubmit={handleApplyFilters} className="bg-surface-container/70 border border-outline/25 rounded-3xl p-5 sm:p-6 shadow-glass backdrop-blur-xl space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {/* Search Query */}
          <div>
            <label className="block text-xs font-mono text-on-surface-variant mb-1 uppercase font-semibold">
              Search Creator / Keyword
            </label>
            <Input
              icon={Search}
              placeholder="e.g. Cooking, Gordon Ramsay, Gym, Tech..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setValidationError(null);
              }}
            />
          </div>

          {/* Platform Selector */}
          <div>
            <label className="block text-xs font-mono text-on-surface-variant mb-1 uppercase font-semibold">
              Platform
            </label>
            <Select
              value={platform}
              onChange={(e) => {
                setPlatform(e.target.value);
                setValidationError(null);
              }}
              options={[
                { label: 'YouTube (Official API)', value: 'YouTube' },
                { label: 'All Platforms', value: 'All' },
                { label: 'Instagram', value: 'Instagram' },
                { label: 'TikTok', value: 'TikTok' },
              ]}
            />
          </div>

          {/* Expanded Product Domain Selector */}
          <div>
            <label className="block text-xs font-mono text-on-surface-variant mb-1 uppercase font-semibold">
              Product Domain
            </label>
            <Select
              value={productDomain}
              onChange={handleProductDomainChange}
              options={PRODUCT_DOMAIN_OPTIONS}
            />
          </div>

          {/* Grouped Canonical Creator Niche Selector */}
          <div>
            <label className="block text-xs font-mono text-on-surface-variant mb-1 uppercase font-semibold">
              Creator Niche
            </label>
            <Select
              value={niche}
              onChange={(e) => {
                setNiche(e.target.value);
                setValidationError(null);
              }}
              options={CREATOR_NICHES_GROUPED}
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-outline/10">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleClearFilters}
            className="text-on-surface-variant hover:text-on-surface"
          >
            <RotateCcw className="w-4 h-4 mr-1.5" />
            Clear Filters
          </Button>

          <Button type="submit" variant="primary" size="sm" loading={loading} className="shadow-glow-primary px-6">
            <Filter className="w-4 h-4 mr-1.5" />
            Apply Filters
          </Button>
        </div>
      </form>

      {/* State A: Initial Load State (No search performed yet) */}
      {!hasSearched && !loading && (
        <div className="text-center py-16 bg-surface-container/40 border border-outline/20 rounded-3xl p-8 backdrop-blur-md max-w-2xl mx-auto space-y-4">
          <div className="w-16 h-16 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto text-primary">
            <Youtube className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-on-surface">Search YouTube creators</h3>
          <p className="text-xs text-on-surface-variant font-mono leading-relaxed max-w-md mx-auto">
            Enter a creator name or keyword and apply filters to discover real YouTube creators.
          </p>
        </div>
      )}

      {/* Results Header */}
      {hasSearched && !loading && (
        <div className="flex items-center justify-between">
          <p className="text-xs font-mono text-on-surface-variant">
            Showing <span className="font-bold text-primary">{youtubeCreators.length}</span> real creator records
          </p>

          {productDomain !== 'All Domains' && (
            <Badge variant="primary" className="font-mono text-xs">
              Domain: {productDomain}
            </Badge>
          )}
        </div>
      )}

      {/* State B: Loading Skeleton */}
      {loading && (
        <div className="space-y-4">
          <div className="text-center py-4 font-mono text-xs text-primary animate-pulse flex items-center justify-center gap-2">
            <RefreshCw className="w-4 h-4 animate-spin" />
            <span>Searching YouTube Data API & processing channels...</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-80 rounded-3xl bg-surface-container/40 border border-outline/10 animate-pulse" />
            ))}
          </div>
        </div>
      )}

      {/* State C: Empty Results State */}
      {hasSearched && !loading && !apiError && youtubeCreators.length === 0 && (
        <div className="text-center py-16 bg-surface-container/40 border border-outline/20 rounded-3xl p-8 backdrop-blur-md max-w-2xl mx-auto space-y-4">
          <div className="w-16 h-16 rounded-full bg-surface-container-high border border-outline/30 flex items-center justify-center mx-auto text-on-surface-variant">
            <Youtube className="w-8 h-8 text-primary" />
          </div>
          <h3 className="text-xl font-bold text-on-surface">No YouTube creators found for this search</h3>
          <p className="text-xs text-on-surface-variant font-mono leading-relaxed max-w-md mx-auto">
            No creators matched your search query or selected product domain filters. Try adjusting your search keywords or clearing your filters.
          </p>
          <Button variant="secondary" size="sm" onClick={handleClearFilters} className="mt-2">
            <RotateCcw className="w-4 h-4 mr-2" />
            Reset Filters
          </Button>
        </div>
      )}

      {/* State D: Success YouTube Creator Cards */}
      {hasSearched && !loading && youtubeCreators.length > 0 && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {youtubeCreators.map((creator) => {
              const isSelected = selectedIds.includes(creator.id || creator.channelId);
              const confidencePct = Math.round((creator.categoryConfidence || creator.nicheConfidence || 0.88) * 100);

              return (
                <div
                  key={creator.id || creator.channelId}
                  className={`group relative rounded-3xl bg-surface-container/70 border transition-all duration-300 p-6 flex flex-col justify-between shadow-glass backdrop-blur-xl hover:border-primary/50 ${isSelected ? 'border-primary ring-1 ring-primary/40 bg-surface-container-high/60' : 'border-outline/20'
                    }`}
                >
                  <div>
                    {/* Card Top Header */}
                    <div className="flex items-start justify-between gap-3 mb-4">
                      <div className="flex items-center gap-3">
                        <Avatar src={creator.thumbnail} name={creator.channelName} size="lg" verified />
                        <div>
                          <h3 className="font-bold text-base text-on-surface group-hover:text-primary transition-colors line-clamp-1">
                            {creator.channelName}
                          </h3>
                          <p className="text-xs font-mono text-on-surface-variant">{creator.username || creator.handle}</p>
                        </div>
                      </div>

                      <MatchScorePill score={confidencePct} />
                    </div>

                    {/* Creator Tags */}
                    <div className="flex flex-wrap gap-2 mb-4">
                      <Badge variant="primary" className="text-xs font-mono flex items-center gap-1">
                        <Youtube className="w-3 h-3 text-red-500" />
                        <span>YouTube</span>
                      </Badge>

                      {creator.primaryProductDomain && (
                        <Badge variant="outline" className="text-xs font-mono text-secondary border-secondary/30">
                          {creator.primaryProductDomain}
                        </Badge>
                      )}

                      {creator.secondaryProductDomains && creator.secondaryProductDomains.length > 0 && (
                        <Badge variant="surface" className="text-xs font-mono text-on-surface-variant">
                          + {creator.secondaryProductDomains[0]}
                        </Badge>
                      )}

                      <Badge variant="surface" className="text-xs font-mono">
                        {creator.niche || 'General'}
                      </Badge>
                    </div>

                    {/* Real Metrics Grid */}
                    <div className="grid grid-cols-2 gap-3 p-3 rounded-2xl bg-surface-container-high/40 border border-outline/10 text-xs font-mono mb-4">
                      <div>
                        <p className="text-on-surface-variant text-[10px] uppercase">Subscribers</p>
                        <p className="font-bold text-on-surface text-sm">{formatNumber(creator.subscribers)}</p>
                      </div>

                      <div>
                        <p className="text-on-surface-variant text-[10px] uppercase">Total Views</p>
                        <p className="font-bold text-on-surface text-sm">{formatNumber(creator.totalViews)}</p>
                      </div>

                      <div>
                        <p className="text-on-surface-variant text-[10px] uppercase">Avg Views</p>
                        <p className="font-bold text-on-surface text-sm">{formatNumber(creator.averageViews)}</p>
                      </div>

                      <div>
                        <p className="text-on-surface-variant text-[10px] uppercase">Engagement</p>
                        <p className="font-bold text-primary text-sm">{creator.engagementRate || 0}%</p>
                      </div>

                      <div>
                        <p className="text-on-surface-variant text-[10px] uppercase">Avg Likes</p>
                        <p className="font-bold text-on-surface text-sm">{formatNumber(creator.averageLikes)}</p>
                      </div>

                      <div>
                        <p className="text-on-surface-variant text-[10px] uppercase">Avg Comments</p>
                        <p className="font-bold text-on-surface text-sm">{formatNumber(creator.averageComments)}</p>
                      </div>
                    </div>

                    {/* Explanatory Formula Label */}
                    <p className="text-[10px] font-mono text-on-surface-variant/70 mb-4 px-1 italic">
                      Engagement Rate = [0.4 × (Views/Subscribers) + 0.4 × (Likes/Views) + 0.2 × (Comments/Views)] × 100
                    </p>

                    {/* Matched Keywords Tags */}
                    {creator.matchedKeywords && creator.matchedKeywords.length > 0 && (
                      <div className="mb-4">
                        <p className="text-[10px] font-mono text-on-surface-variant uppercase mb-1">Matched Signal Keywords:</p>
                        <div className="flex flex-wrap gap-1">
                          {creator.matchedKeywords.slice(0, 4).map((kw, idx) => (
                            <span key={idx} className="px-2 py-0.5 rounded-full bg-primary/10 border border-primary/20 text-[10px] font-mono text-primary">
                              #{kw}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Card Action Buttons */}
                  <div className="space-y-2 pt-2 border-t border-outline/10">
                    <div className="flex items-center gap-2">
                      <Button
                        variant={isSelected ? 'secondary' : 'outline'}
                        size="sm"
                        onClick={() => toggleSelect(creator)}
                        className="flex-1"
                      >
                        {isSelected ? <Check className="w-4 h-4 mr-1 text-primary" /> : <Plus className="w-4 h-4 mr-1" />}
                        {isSelected ? 'Selected' : 'Compare'}
                      </Button>

                      <Button variant="ghost" size="sm" onClick={() => openInspector(creator)}>
                        <Eye className="w-4 h-4 mr-1 text-secondary" />
                        Inspect
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination: Load More Creators Button */}
          {nextPageToken && (
            <div className="text-center pt-4">
              <Button
                variant="outline"
                onClick={handleLoadMore}
                loading={loadMoreLoading}
                className="font-mono text-xs shadow-md px-8"
              >
                <ChevronDown className="w-4 h-4 mr-1.5" /> Load More Creators
              </Button>
            </div>
          )}
        </div>
      )}

      {/* YouTube Inspector Modal */}
      {selectedYtCreator && (
        <Modal
          isOpen={inspectorModalOpen}
          onClose={() => setInspectorModalOpen(false)}
          title={`Audit Inspector: ${selectedYtCreator.channelName}`}
          maxWidth="max-w-4xl"
        >
          <div className="space-y-6">
            {/* Creator Overview Banner */}
            <div className="flex items-center gap-4 p-4 rounded-2xl bg-surface-container-high/60 border border-outline/20">
              <Avatar src={selectedYtCreator.thumbnail} name={selectedYtCreator.channelName} size="lg" verified />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-lg text-on-surface">{selectedYtCreator.channelName}</h3>
                  <a
                    href={selectedYtCreator.channelUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-primary hover:underline flex items-center text-xs"
                  >
                    <ExternalLink className="w-3.5 h-3.5 ml-1" />
                  </a>
                </div>
                <p className="text-xs font-mono text-on-surface-variant">{selectedYtCreator.username}</p>
                <div className="flex gap-4 text-xs font-mono text-on-surface-variant mt-1">
                  <span>Subscribers: <strong className="text-on-surface">{formatNumber(selectedYtCreator.subscribers)}</strong></span>
                  <span>Total Views: <strong className="text-on-surface">{formatNumber(selectedYtCreator.totalViews)}</strong></span>
                  <span>Domain Match: <strong className="text-secondary">{selectedYtCreator.primaryProductDomain || selectedYtCreator.productDomain || 'N/A'}</strong></span>
                </div>
              </div>
            </div>

            {/* Inspector Tabs */}
            <div className="flex border-b border-outline/20">
              <button
                onClick={() => setInspectorTab('videos')}
                className={`px-4 py-2 text-xs font-mono font-bold border-b-2 transition-colors ${inspectorTab === 'videos' ? 'border-primary text-primary' : 'border-transparent text-on-surface-variant'
                  }`}
              >
                Top Recent Videos ({ytVideos.length})
              </button>

              <button
                onClick={() => {
                  setInspectorTab('comments');
                  if (ytComments.length === 0 && !commentsDisabled) loadChannelComments();
                }}
                className={`px-4 py-2 text-xs font-mono font-bold border-b-2 transition-colors ${inspectorTab === 'comments' ? 'border-primary text-primary' : 'border-transparent text-on-surface-variant'
                  }`}
              >
                Real Channel Comments ({ytComments.length})
              </button>
            </div>

            {/* Videos Tab */}
            {inspectorTab === 'videos' && (
              <div className="space-y-4">
                {inspectorLoading && <p className="text-xs font-mono text-on-surface-variant">Loading real videos from YouTube API...</p>}
                {!inspectorLoading && ytVideos.length === 0 && (
                  <div className="p-6 text-center bg-surface-container/40 rounded-2xl border border-outline/10 text-xs font-mono text-on-surface-variant">
                    No recent videos retrieved for this channel.
                  </div>
                )}
                {!inspectorLoading && ytVideos.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {ytVideos.map((vid, idx) => (
                      <div key={idx} className="p-4 rounded-2xl bg-surface-container/60 border border-outline/15 space-y-3 flex flex-col justify-between">
                        <div className="space-y-2">
                          <div className="flex gap-3">
                            {vid.thumbnail && (
                              <img src={vid.thumbnail} alt={vid.title} className="w-24 h-16 object-cover rounded-lg shrink-0" />
                            )}
                            <div>
                              <a
                                href={vid.videoUrl || `https://www.youtube.com/watch?v=${vid.videoId}`}
                                target="_blank"
                                rel="noreferrer"
                                className="font-bold text-xs text-on-surface hover:text-primary transition-colors line-clamp-2"
                              >
                                {vid.title}
                              </a>
                              <p className="text-[10px] font-mono text-on-surface-variant mt-1">
                                {vid.publishedAt ? new Date(vid.publishedAt).toLocaleDateString() : 'N/A'}
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between text-[10px] font-mono text-on-surface-variant pt-2 border-t border-outline/10 gap-2">
                          <div className="flex items-center gap-3">
                            <span className="flex items-center gap-1" title="Views"><Eye className="w-3 h-3 text-primary" /> {formatNumber(vid.views ?? vid.viewCount)}</span>
                            <span className="flex items-center gap-1" title="Likes"><ThumbsUp className="w-3 h-3 text-secondary" /> {formatNumber(vid.likes ?? vid.likeCount)}</span>
                            <span className="flex items-center gap-1" title="Comments"><MessageSquare className="w-3 h-3 text-accent" /> {formatNumber(vid.comments ?? vid.commentCount)}</span>
                          </div>

                          <a
                            href={vid.videoUrl || `https://www.youtube.com/watch?v=${vid.videoId}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center text-[10px] font-mono text-primary hover:underline"
                          >
                            Watch <ExternalLink className="w-3 h-3 ml-1" />
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Comments Tab */}
            {inspectorTab === 'comments' && (
              <div className="space-y-4">
                {inspectorLoading && <p className="text-xs font-mono text-on-surface-variant">Loading real comments from YouTube API...</p>}

                {(commentsDisabled || commentsMessage) && (
                  <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs font-mono text-amber-300 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>{commentsMessage || 'Comments are unavailable for this content.'}</span>
                  </div>
                )}

                {!inspectorLoading && !commentsDisabled && ytComments.length > 0 && (
                  <div className="space-y-3 max-h-80 overflow-y-auto pr-2">
                    {ytComments.map((cmt, idx) => (
                      <div key={idx} className="p-3 rounded-xl bg-surface-container/60 border border-outline/10 space-y-1.5">
                        <div className="flex items-center justify-between text-[11px] font-mono">
                          <div className="flex items-center gap-2">
                            {cmt.authorAvatar && (
                              <img src={cmt.authorAvatar} alt={cmt.author} className="w-5 h-5 rounded-full object-cover" />
                            )}
                            <span className="font-bold text-primary">{cmt.author || cmt.authorDisplayName || 'Anonymous User'}</span>
                          </div>
                          <span className="text-[10px] text-on-surface-variant">
                            {cmt.publishedAt ? new Date(cmt.publishedAt).toLocaleDateString() : ''}
                          </span>
                        </div>
                        <p className="text-xs text-on-surface leading-relaxed pl-7">{cmt.text || cmt.textDisplay || ''}</p>
                        <div className="flex items-center justify-between pl-7 text-[10px] font-mono text-on-surface-variant pt-1">
                          <span className="flex items-center gap-1">
                            <ThumbsUp className="w-3 h-3 text-secondary" /> {cmt.likes || cmt.likeCount || 0} likes
                          </span>
                          {cmt.youtubeLink && (
                            <a href={cmt.youtubeLink} target="_blank" rel="noreferrer" className="text-primary hover:underline flex items-center">
                              View on YouTube <ExternalLink className="w-3 h-3 ml-1" />
                            </a>
                          )}
                        </div>
                      </div>
                    ))}

                    {commentsNextPageToken && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => loadChannelComments(commentsNextPageToken)}
                        className="w-full text-xs font-mono"
                      >
                        Load More Comments
                      </Button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
};
