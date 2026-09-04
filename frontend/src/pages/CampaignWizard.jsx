import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Sparkles,
  Check,
  ArrowRight,
  ArrowLeft,
  Target,
  Users,
  SlidersHorizontal,
  Rocket,
  CheckCircle,
  Youtube,
  Plus,
  RefreshCw,
  AlertTriangle,
  Globe,
  MapPin,
  GitCompare,
  Eye,
} from 'lucide-react';
import { Input } from '../components/common/Input';
import { Select } from '../components/common/Select';
import { Button } from '../components/common/Button';
import { Avatar } from '../components/common/Avatar';
import { Badge } from '../components/common/Badge';
import { MatchScorePill } from '../components/common/MatchScorePill';
import { campaignService } from '../services/campaignService';
import { Modal } from '../components/common/Modal';
import { youtubeService } from '../services/youtubeService';
import { useToast } from '../contexts/ToastContext';
import { CREATOR_NICHES_GROUPED } from '../config/creatorNiches';
import { GEOGRAPHIC_REGIONS, CREATOR_LOCATION_OPTIONS, countryToRegion } from '../utils/geoMapper';

const PRODUCT_DOMAIN_OPTIONS = [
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

export const CampaignWizard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { success, error: toastError } = useToast();
  const [step, setStep] = useState(1);

  const todayStr = new Date().toISOString().split('T')[0];
  const defaultEndDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  const initialComparedCreators = location.state?.comparedCreators || [];
  const initialSelectedIds = location.state?.selectedCreatorIds || initialComparedCreators.map((c) => c._id || c.id || c.channelId);

  // Form State (0 API calls while editing Step 1 & Step 2)
  const [formData, setFormData] = useState({
    name: 'Q4 Lumina AI Global Launch',
    productDomain: 'Technology & Gadgets',
    creatorNiche: 'Consumer Electronics',
    objective: 'Increase brand awareness & app installs',
    budget: 50000,
    startDate: todayStr,
    endDate: defaultEndDate,
    targetGeography: 'North America',
    creatorLocation: 'Any Location',
    minAge: '14',
    maxAge: '100',
    contentType: 'YouTube Videos and Shorts',
  });

  // Step 3 Real YouTube Discovery States
  const [discoveredCreators, setDiscoveredCreators] = useState(initialComparedCreators);
  const [selectedCreatorIds, setSelectedCreatorIds] = useState(initialSelectedIds);
  const [step3Loading, setStep3Loading] = useState(false);
  const [savingCampaign, setSavingCampaign] = useState(false);
  const [step3Error, setStep3Error] = useState(null);
  const [hasFetchedStep3, setHasFetchedStep3] = useState(false);
  const [inspectorModalOpen, setInspectorModalOpen] = useState(false);
  const [selectedYtCreator, setSelectedYtCreator] = useState(null);
  const enrichingIdsRef = React.useRef(new Set());

  const updateForm = (key, value) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  // Step 3 Automatic Discovery Fetch (Triggered ONLY on entering Step 3)
  useEffect(() => {
    if (step === 3 && !hasFetchedStep3) {
      fetchRealYouTubeCreators();
    }
  }, [step]);

  const fetchRealYouTubeCreators = async () => {
    setStep3Loading(true);
    setStep3Error(null);

    try {
      const res = await youtubeService.getRecommendations({
        productDomain: formData.productDomain !== 'All Domains' ? formData.productDomain : '',
        niche: formData.creatorNiche !== 'All Niches' ? formData.creatorNiche : '',
        creatorLocation: formData.creatorLocation !== 'Any Location' ? formData.creatorLocation : '',
        campaignObjective: formData.objective,
      });

      const creators = res.creators || [];
      setDiscoveredCreators(creators);
      setHasFetchedStep3(true);

      // Pre-select top 2 creators if none selected yet
      if (selectedCreatorIds.length === 0 && creators.length > 0) {
        setSelectedCreatorIds(creators.slice(0, 2).map((c) => c.channelId || c._id || c.id));
      }
    } catch (err) {
      console.error('[CampaignWizard Log] Real YouTube discovery failed:', err);
      setStep3Error(err.message || 'Unable to retrieve YouTube creators.');
      setDiscoveredCreators([]);
    } finally {
      setStep3Loading(false);
    }
  };

  const toggleCreatorSelectionForCampaign = (id) => {
    setSelectedCreatorIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const validateStep = (currentStep) => {
    if (currentStep === 1) {
      if (!formData.name || !formData.name.trim()) {
        toastError('Please enter a Campaign Name');
        return false;
      }
      if (!formData.productDomain) {
        toastError('Please select a Product Domain');
        return false;
      }
      if (!formData.objective || !formData.objective.trim()) {
        toastError('Please enter a Primary Campaign Objective');
        return false;
      }
      if (!formData.startDate || formData.startDate < todayStr) {
        toastError('Start Date cannot be in the past');
        return false;
      }
    }
    if (currentStep === 2) {
      const minA = Number(formData.minAge);
      const maxA = Number(formData.maxAge);
      if (isNaN(minA) || minA < 14 || minA > 100) {
        toastError('Minimum age must be between 14 and 100');
        return false;
      }
      if (isNaN(maxA) || maxA < 14 || maxA > 100) {
        toastError('Maximum age must be between 14 and 100');
        return false;
      }
      if (minA > maxA) {
        toastError('Minimum target age cannot be greater than maximum target age');
        return false;
      }
    }
    return true;
  };

  const handleNextStep = () => {
    if (validateStep(step)) {
      setStep((s) => s + 1);
    }
  };

  // Step 3 Final Post-Selection Action Handler (Branching based on selectedCreatorIds count)
  const handleStep3FinalAction = async () => {
    const selectedCount = selectedCreatorIds.length;

    // CASE 1: 0 Creators Selected -> Block continuation
    if (selectedCount === 0) {
      toastError('Select at least one creator to continue.');
      return;
    }

    setSavingCampaign(true);

    try {
      const selectedCreatorsObjects = discoveredCreators.filter((c) => {
        const id = c.channelId || c._id || c.id;
        return selectedCreatorIds.includes(id);
      });

      const payload = {
        ...formData,
        selectedCreatorIds,
        comparedCreators: selectedCreatorsObjects,
      };

      // 1. Save campaign first to MongoDB
      const createdCampaign = await campaignService.createCampaign(payload);
      const createdId = createdCampaign?._id || createdCampaign?.id;

      if (!createdId) {
        throw new Error('Unable to save campaign. Please try again.');
      }

      success('Campaign saved successfully!');

      // CASE 2: Exactly 1 Creator Selected -> Navigate directly to /influencers/:id
      if (selectedCount === 1) {
        const singleCreator = selectedCreatorsObjects[0];
        const targetId = singleCreator?._id || singleCreator?.id || singleCreator?.channelId || selectedCreatorIds[0];
        navigate(`/influencers/${targetId}`, { state: { creator: singleCreator } });
        return;
      }

      // CASE 3: 2 or More Creators Selected -> Navigate to Compare Creators (/compare)
      if (selectedCount >= 2) {
        navigate(`/compare?campaignId=${createdId}`, {
          state: {
            campaignId: createdId,
            selectedCreatorIds,
            comparedCreators: selectedCreatorsObjects,
          },
        });
      }
    } catch (err) {
      console.error('[CampaignWizard Log] Save campaign failed:', err);
      toastError(err.message || 'Unable to save campaign. Please try again.');
    } finally {
      setSavingCampaign(false);
    }
  };

  const formatNumber = (num) => {
    if (num === null || num === undefined) return 'N/A';
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  const steps = [
    { num: 1, title: 'Objectives & Budget', icon: Target },
    { num: 2, title: 'Target Audience & Geo', icon: Users },
    { num: 3, title: 'Real Creator Matching', icon: SlidersHorizontal },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Top Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/15 border border-primary/30 text-xs font-mono text-primary">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Real YouTube Data API v3 Campaign Matching</span>
        </div>
        <h1 className="text-3xl font-bold text-on-surface">Create New Campaign</h1>
        <p className="text-xs font-mono text-on-surface-variant">
          Specify campaign criteria to discover and match real YouTube creators.
        </p>
      </div>

      {/* Progress Step Indicator */}
      <div className="grid grid-cols-3 gap-3">
        {steps.map((s) => {
          const Icon = s.icon;
          const isActive = step === s.num;
          const isDone = step > s.num;

          return (
            <div
              key={s.num}
              onClick={() => {
                if (isDone) setStep(s.num);
              }}
              className={`p-3 rounded-2xl border text-xs font-mono transition-all cursor-pointer flex items-center gap-3 ${
                isActive
                  ? 'bg-primary/15 border-primary text-on-surface ring-1 ring-primary/40'
                  : isDone
                  ? 'bg-surface-container-high/60 border-outline/30 text-primary'
                  : 'bg-surface-container/40 border-outline/10 text-on-surface-variant opacity-60'
              }`}
            >
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold shrink-0 ${isActive ? 'bg-primary text-primary-on' : isDone ? 'bg-primary/20 text-primary' : 'bg-surface-container-highest'}`}>
                {isDone ? <Check className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
              </div>
              <div className="truncate">
                <p className="text-[10px] text-on-surface-variant uppercase font-semibold">Step {s.num}</p>
                <p className="font-bold text-on-surface truncate">{s.title}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Form Step Body */}
      <div className="bg-surface-container/70 border border-outline/25 rounded-3xl p-6 sm:p-8 shadow-glass backdrop-blur-xl space-y-6">
        {/* STEP 1: Campaign Metadata */}
        {step === 1 && (
          <div className="space-y-6">
            <h3 className="text-lg font-bold text-on-surface flex items-center gap-2">
              <Target className="w-5 h-5 text-primary" />
              Step 1: Campaign Information & Taxonomy Selection
            </h3>

            <Input
              label="Campaign Name *"
              placeholder="e.g. Q4 Lumina AI Global Launch"
              value={formData.name}
              onChange={(e) => updateForm('name', e.target.value)}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Select
                label="Product Domain *"
                value={formData.productDomain}
                onChange={(e) => updateForm('productDomain', e.target.value)}
                options={PRODUCT_DOMAIN_OPTIONS}
              />

              <Select
                label="Creator Niche *"
                value={formData.creatorNiche}
                onChange={(e) => updateForm('creatorNiche', e.target.value)}
                options={CREATOR_NICHES_GROUPED}
              />
            </div>

            <Input
              label="Primary Campaign Objective *"
              placeholder="e.g. Increase brand awareness, drive sales, app installs..."
              value={formData.objective}
              onChange={(e) => updateForm('objective', e.target.value)}
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Input
                label="Total Budget ($) *"
                type="number"
                min="1000"
                value={formData.budget}
                onChange={(e) => updateForm('budget', Number(e.target.value))}
              />

              <Input
                label="Start Date *"
                type="date"
                min={todayStr}
                value={formData.startDate}
                onChange={(e) => updateForm('startDate', e.target.value)}
              />

              <Input
                label="End Date *"
                type="date"
                min={formData.startDate || todayStr}
                value={formData.endDate}
                onChange={(e) => updateForm('endDate', e.target.value)}
              />
            </div>
          </div>
        )}

        {/* STEP 2: Target Audience & Geographic Criteria */}
        {step === 2 && (
          <div className="space-y-6">
            <h3 className="text-lg font-bold text-on-surface flex items-center gap-2">
              <Users className="w-5 h-5 text-secondary" />
              Step 2: Target Demographics & Geographic Criteria
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Select
                label="Target Geography *"
                value={formData.targetGeography}
                onChange={(e) => updateForm('targetGeography', e.target.value)}
                options={GEOGRAPHIC_REGIONS}
              />

              <Select
                label="YouTube Creator Location"
                value={formData.creatorLocation}
                onChange={(e) => updateForm('creatorLocation', e.target.value)}
                options={CREATOR_LOCATION_OPTIONS}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Select
                label="Deliverable Content Format"
                value={formData.contentType}
                onChange={(e) => updateForm('contentType', e.target.value)}
                options={[
                  { label: 'YouTube Videos and Shorts', value: 'YouTube Videos and Shorts' },
                  { label: 'Instagram Reel or Post', value: 'Instagram Reel or Post' },
                  { label: 'Twitter/X Post', value: 'Twitter/X Post' },
                  { label: 'Multi-platform Bundle', value: 'Multi-platform Bundle' },
                ]}
              />

              <Input
                label="Min Target Age (14-100)"
                type="number"
                min="14"
                max="100"
                value={formData.minAge}
                onChange={(e) => updateForm('minAge', e.target.value)}
              />

              <Input
                label="Max Target Age (14-100)"
                type="number"
                min="14"
                max="100"
                value={formData.maxAge}
                onChange={(e) => updateForm('maxAge', e.target.value)}
              />
            </div>
          </div>
        )}

        {/* STEP 3: Real YouTube Creator Discovery & Selection */}
        {step === 3 && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-on-surface flex items-center gap-2">
                <SlidersHorizontal className="w-5 h-5 text-accent" />
                Step 3: Real YouTube Creator Discovery & Selection
              </h3>

              <Button
                variant="outline"
                size="sm"
                onClick={fetchRealYouTubeCreators}
                loading={step3Loading}
                className="text-xs font-mono"
              >
                <RefreshCw className="w-3.5 h-3.5 mr-1" /> Refresh Matching
              </Button>
            </div>

            {/* Criteria Summary Box & Live Selection Counter */}
            <div className="p-3.5 rounded-2xl bg-surface-container-high/40 border border-outline/15 text-xs font-mono flex flex-wrap gap-4 items-center justify-between">
              <div>
                <span className="text-on-surface-variant">Domain:</span> <strong className="text-primary">{formData.productDomain}</strong>
                <span className="mx-2 text-outline">|</span>
                <span className="text-on-surface-variant">Niche:</span> <strong className="text-secondary">{formData.creatorNiche}</strong>
              </div>

              <div className="flex items-center gap-3">
                <span className="px-3 py-1 rounded-full bg-primary/15 border border-primary/30 text-primary font-bold">
                  {selectedCreatorIds.length} creator{selectedCreatorIds.length !== 1 ? 's' : ''} selected
                </span>
              </div>
            </div>

            {/* Loading Skeleton */}
            {step3Loading && (
              <div className="space-y-4 text-center py-12 bg-surface-container-high/30 rounded-2xl border border-outline/10 p-6">
                <RefreshCw className="w-8 h-8 text-primary animate-spin mx-auto mb-2" />
                <p className="text-sm font-bold text-on-surface">Finding real YouTube creators matching your campaign criteria...</p>
                <p className="text-xs text-on-surface-variant font-mono">Querying official YouTube Data API v3 and evaluating weighted relevance scores</p>
              </div>
            )}

            {/* Error State */}
            {!step3Loading && step3Error && (
              <div className="p-6 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-center space-y-3 font-mono">
                <AlertTriangle className="w-8 h-8 text-amber-400 mx-auto" />
                <h4 className="font-bold text-sm text-amber-400">Unable to retrieve YouTube creators</h4>
                <p className="text-xs text-amber-200">{step3Error}</p>
                <Button variant="outline" size="sm" onClick={fetchRealYouTubeCreators}>
                  <RefreshCw className="w-3.5 h-3.5 mr-1" /> Retry Search
                </Button>
              </div>
            )}

            {/* Empty State */}
            {!step3Loading && !step3Error && discoveredCreators.length === 0 && (
              <div className="p-8 rounded-2xl bg-surface-container-high/40 border border-outline/20 text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto text-primary">
                  <Youtube className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-base text-on-surface">No matching YouTube creators found</h4>
                <p className="text-xs text-on-surface-variant font-mono max-w-md mx-auto">
                  Try changing the product domain, niche, target geography, or creator location criteria in previous steps.
                </p>
                <Button variant="secondary" size="sm" onClick={() => setStep(1)}>
                  Back / Edit Criteria
                </Button>
              </div>
            )}

            {/* Real Creator Cards List */}
            {!step3Loading && !step3Error && discoveredCreators.length > 0 && (
              <div className="space-y-4">
                <p className="text-xs font-mono text-on-surface-variant">
                  Discovered <span className="font-bold text-primary">{discoveredCreators.length}</span> real YouTube creators. Select creators for campaign roster:
                </p>

                {(() => {
                  const groups = {
                    Nano: [],
                    Micro: [],
                    Macro: [],
                  };
                  discoveredCreators.forEach((creator) => {
                    const subs = Number(creator.subscribers || 0);
                    const type = creator.influencerType || (subs < 10000 ? 'Nano' : subs < 100000 ? 'Micro' : 'Macro');
                    if (groups[type]) groups[type].push(creator);
                  });

                  const getMatchPercentage = (creator) =>
                    Math.round(
                      Number(creator.categoryConfidence ?? creator.nicheConfidence ?? 0) * 100
                    );

                  const renderGroup = (type, creators) => {
                    if (!creators || creators.length === 0) return null;
                    const sorted = [...creators].sort((a, b) => getMatchPercentage(b) - getMatchPercentage(a));
                    return (
                      <div key={type} className="mb-8">
                        <h2 className="text-2xl font-bold mb-4 text-on-surface">{type} Influencers</h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {sorted.map((creator) => {
                            const id = creator.channelId || creator._id || creator.id;
                            const isSelected = selectedCreatorIds.includes(id);
                            const confidencePct = getMatchPercentage(creator);
                            const creatorRegion = creator.creatorLocation || countryToRegion(creator.country);
                            return (
                              <div
                                key={id}
                                onClick={() => toggleCreatorSelectionForCampaign(id)}
                                className={`p-5 rounded-3xl border transition-all cursor-pointer flex flex-col justify-between space-y-4 ${
                                  isSelected
                                    ? 'bg-primary/10 border-primary ring-1 ring-primary/40 shadow-glow-primary/20'
                                    : 'bg-surface-container-high/30 border-outline/20 hover:border-outline/40'
                                }`}
                              >
                                <div>
                                  <div className="flex items-start justify-between gap-3 mb-3">
                                    <div className="flex items-center gap-3">
                                      <Avatar src={creator.thumbnail || creator.avatar} name={creator.channelName || creator.name} size="md" verified />
                                      <div>
                                        <h4 className="font-bold text-sm text-on-surface line-clamp-1">
                                          {creator.channelName || creator.name}
                                        </h4>
                                        <p className="text-xs font-mono text-on-surface-variant">
                                          {creator.username || creator.handle}
                                        </p>
                                      </div>
                                    </div>
                                    <MatchScorePill score={confidencePct} />
                                  </div>
                                  <div className="flex flex-wrap gap-1.5 mb-3 text-xs font-mono">
                                    <Badge variant="primary" className="text-[10px] flex items-center gap-1">
                                      <Youtube className="w-3 h-3 text-red-500" /> YouTube
                                    </Badge>
                                    {creator.primaryProductDomain && (
                                      <Badge variant="outline" className="text-[10px] text-secondary border-secondary/30">
                                        {creator.primaryProductDomain}
                                      </Badge>
                                    )}
                                    <Badge variant="surface" className="text-[10px]">
                                      {creator.niche || 'General'}
                                    </Badge>
                                    <Badge variant="surface" className="text-[10px] text-accent">
                                      {creatorRegion}
                                    </Badge>
                                  </div>
                                  <div className="grid grid-cols-2 gap-2 p-2.5 rounded-2xl bg-surface-container-high/40 border border-outline/10 text-[11px] font-mono">
                                    <div>
                                      <span className="text-on-surface-variant text-[9px] uppercase block">Subscribers</span>
                                      <strong className="text-on-surface">{formatNumber(creator.subscribers)}</strong>
                                    </div>
                                    <div>
                                      <span className="text-on-surface-variant text-[9px] uppercase block">Avg Views</span>
                                      <strong className="text-on-surface">{formatNumber(creator.averageViews)}</strong>
                                    </div>
                                    <div>
                                      <span className="text-on-surface-variant text-[9px] uppercase block">Engagement</span>
                                      <strong className="text-primary">{creator.engagementRate || 0}%</strong>
                                    </div>
                                    <div>
                                      <span className="text-on-surface-variant text-[9px] uppercase block">Country</span>
                                      <strong className="text-on-surface">{creator.country || 'N/A'}</strong>
                                    </div>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2 pt-2 border-t border-outline/10 mt-2">
                                  <Button
                                    variant={isSelected ? 'secondary' : 'outline'}
                                    size="sm"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      toggleCreatorSelectionForCampaign(id);
                                    }}
                                    className="flex-1 text-xs font-mono"
                                  >
                                    {isSelected ? (
                                      <>
                                        <Check className="w-3.5 h-3.5 mr-1 text-primary" /> Selected for Campaign
                                      </>
                                    ) : (
                                      <>
                                        <Plus className="w-3.5 h-3.5 mr-1" /> Select Creator
                                      </>
                                    )}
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
              </div>
            )}
          </div>
        )}

        {/* Wizard Footer Navigation */}
        <div className="flex items-center justify-between pt-4 border-t border-outline/10">
          {step > 1 ? (
            <Button variant="outline" size="sm" onClick={() => setStep((s) => s - 1)}>
              <ArrowLeft className="w-4 h-4 mr-1.5" /> Back
            </Button>
          ) : <div />}

          {step < 3 ? (
            <Button variant="primary" size="sm" onClick={handleNextStep}>
              Next <ArrowRight className="w-4 h-4 ml-1.5" />
            </Button>
          ) : (
            <Button
              variant="primary"
              size="sm"
              onClick={handleStep3FinalAction}
              disabled={selectedCreatorIds.length === 0 || savingCampaign}
              loading={savingCampaign}
              className="shadow-glow-primary px-8"
            >
              {selectedCreatorIds.length === 0 && 'Select Creators'}
              {selectedCreatorIds.length === 1 && <>View Creator & Sentiment <ArrowRight className="w-4 h-4 ml-1.5" /></>}
              {selectedCreatorIds.length >= 2 && <><GitCompare className="w-4 h-4 mr-1.5" /> Compare Selected Creators ({selectedCreatorIds.length})</>}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
