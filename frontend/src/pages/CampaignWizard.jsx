import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Sparkles, Check, ArrowRight, ArrowLeft, Target, DollarSign, Users, SlidersHorizontal, Rocket, CheckCircle } from 'lucide-react';
import { Input } from '../components/common/Input';
import { Select } from '../components/common/Select';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { Avatar } from '../components/common/Avatar';
import { campaignService } from '../services/campaignService';
import { influencerService } from '../services/influencerService';
import { useToast } from '../contexts/ToastContext';

export const CampaignWizard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { success, error: toastError } = useToast();
  const [step, setStep] = useState(1);

  const todayStr = new Date().toISOString().split('T')[0];
  const defaultEndDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  const initialComparedCreators = location.state?.comparedCreators || [];
  const initialSelectedIds = location.state?.selectedCreatorIds || initialComparedCreators.map((c) => c._id || c.id);

  const [comparedCreators, setComparedCreators] = useState(initialComparedCreators);
  const [selectedCreatorIds, setSelectedCreatorIds] = useState(initialSelectedIds);

  // Form State
  const [formData, setFormData] = useState({
    name: 'Q4 Lumina AI Global Launch',
    productDomain: 'Food',
    objective: 'Brand Awareness & App Installs',
    budget: 50000,
    startDate: todayStr,
    endDate: defaultEndDate,
    targetGeography: 'North America & EU',
    minAge: '14',
    maxAge: '100',
    contentType: 'YouTube Video',
    minMatchScore: 85,
    minEngagement: 4.5,
    maxCpe: 0.15,
  });

  useEffect(() => {
    const fetchComparedIfEmpty = async () => {
      if (comparedCreators.length === 0) {
        try {
          const items = await influencerService.getCompared();
          setComparedCreators(items || []);
          if (selectedCreatorIds.length === 0) {
            setSelectedCreatorIds(items.map((c) => c._id || c.id));
          }
        } catch (e) {}
      }
    };
    fetchComparedDataIfEmpty();
  }, []);

  const fetchComparedDataIfEmpty = async () => {
    if (comparedCreators.length === 0) {
      try {
        const items = await influencerService.getCompared();
        setComparedCreators(items || []);
        if (selectedCreatorIds.length === 0) {
          setSelectedCreatorIds(items.map((c) => c._id || c.id));
        }
      } catch (e) {}
    }
  };

  const updateForm = (key, value) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const toggleCreatorSelectionForCampaign = (id) => {
    setSelectedCreatorIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const validateStep = (currentStep) => {
    if (currentStep === 1) {
      if (!formData.productDomain) {
        toastError('Please select a Product Domain (Food, Fitness, or Cosmetics)');
        return false;
      }
      if (!formData.objective || !formData.objective.trim()) {
        toastError('Please enter a Primary Campaign Objective');
        return false;
      }
      if (!formData.startDate || formData.startDate < todayStr) {
        toastError('Start Date cannot be in the past. Minimum selectable date is today.');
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

  // Final Action: Submit campaign and trigger post-creation cleanup (Requirement 5, 6, 7, 8, 9, 15)
  const handleFinish = async () => {
    if (!validateStep(1) || !validateStep(2)) return;

    if (selectedCreatorIds.length === 0) {
      toastError('Please select at least 1 compared creator for this campaign.');
      return;
    }

    try {
      const payload = {
        ...formData,
        selectedCreatorIds,
      };

      const createdCampaign = await campaignService.createCampaign(payload);
      success('Campaign created successfully! Selected creators retained & temporary creators cleaned up.');
      navigate('/ai-processing', { state: { campaign: createdCampaign || payload } });
    } catch (e) {
      toastError(e.message || 'Failed to create campaign. No creators were deleted.');
    }
  };

  const steps = [
    { num: 1, title: 'Objectives & Budget', icon: Target },
    { num: 2, title: 'Target Audience', icon: Users },
    { num: 3, title: 'Creator Selection & AI Matching', icon: SlidersHorizontal },
    { num: 4, title: 'Review & Launch', icon: Rocket },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Top Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/15 border border-primary/30 text-xs font-mono text-primary">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Campaign Architect & Creator Selection</span>
        </div>
        <h1 className="text-3xl font-bold text-on-surface">Create New Campaign</h1>
        <p className="text-xs font-mono text-on-surface-variant">
          Select creators for your campaign. Unselected temporary creators will be cleaned up after launch.
        </p>
      </div>

      {/* Progress Step Indicator */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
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
        {/* STEP 1: Objectives & Budget */}
        {step === 1 && (
          <div className="space-y-6">
            <h3 className="text-lg font-bold text-on-surface flex items-center gap-2">
              <Target className="w-5 h-5 text-primary" />
              Step 1: Campaign Metadata & Financial Allocations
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
                options={[
                  { label: 'Food & Culinary', value: 'Food' },
                  { label: 'Fitness & Sports', value: 'Fitness' },
                  { label: 'Cosmetics & Beauty', value: 'Cosmetics' },
                ]}
              />

              <Input
                label="Primary Objective *"
                placeholder="e.g. Brand Awareness & App Installs"
                value={formData.objective}
                onChange={(e) => updateForm('objective', e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Input
                label="Total Campaign Budget ($) *"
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

        {/* STEP 2: Target Audience */}
        {step === 2 && (
          <div className="space-y-6">
            <h3 className="text-lg font-bold text-on-surface flex items-center gap-2">
              <Users className="w-5 h-5 text-secondary" />
              Step 2: Target Demographics & Delivery Formats
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Select
                label="Deliverable Content Format"
                value={formData.contentType}
                onChange={(e) => updateForm('contentType', e.target.value)}
                options={[
                  { label: 'YouTube Video', value: 'YouTube Video' },
                  { label: 'YouTube Shorts', value: 'YouTube Shorts' },
                  { label: 'Instagram Reel', value: 'Instagram Reel' },
                  { label: 'Instagram Post', value: 'Instagram Post' },
                  { label: 'Multi-Platform Bundle', value: 'Multi-Platform Bundle' },
                ]}
              />

              <Input
                label="Target Geography"
                placeholder="e.g. North America & EU"
                value={formData.targetGeography}
                onChange={(e) => updateForm('targetGeography', e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Min Target Age (Min: 14)"
                type="number"
                min="14"
                max="100"
                value={formData.minAge}
                onChange={(e) => updateForm('minAge', e.target.value)}
              />
              <Input
                label="Max Target Age (Max: 100)"
                type="number"
                min="14"
                max="100"
                value={formData.maxAge}
                onChange={(e) => updateForm('maxAge', e.target.value)}
              />
            </div>
          </div>
        )}

        {/* STEP 3: Creator Selection & AI Parameters */}
        {step === 3 && (
          <div className="space-y-6">
            <h3 className="text-lg font-bold text-on-surface flex items-center gap-2">
              <SlidersHorizontal className="w-5 h-5 text-tertiary" />
              Step 3: Select Creators for Campaign
            </h3>

            <p className="text-xs font-mono text-on-surface-variant">
              Check the creators you want to include in this campaign. Unselected creators will be removed from MongoDB after launch.
            </p>

            {/* Compared Creators Selection Checklist */}
            <div className="space-y-3">
              {comparedCreators.length === 0 && (
                <p className="text-xs font-mono text-amber-400">No compared creators found. Proceeding will match creators automatically.</p>
              )}

              {comparedCreators.map((creator) => {
                const id = creator._id || creator.id;
                const isSelected = selectedCreatorIds.includes(id);

                return (
                  <div
                    key={id}
                    onClick={() => toggleCreatorSelectionForCampaign(id)}
                    className={`flex items-center justify-between p-4 rounded-2xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-primary/15 border-primary text-on-surface'
                        : 'bg-surface-container-high/40 border-outline/10 opacity-60 hover:opacity-100'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Avatar src={creator.avatar || creator.thumbnail} name={creator.name || creator.channelName} size="md" />
                      <div>
                        <h4 className="font-bold text-sm text-on-surface">{creator.name || creator.channelName}</h4>
                        <p className="text-xs font-mono text-on-surface-variant">{creator.handle || creator.username} • {creator.niche || 'YouTube'}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 font-mono text-xs">
                      <span className="text-primary font-bold">{creator.engagementRate || '0%'} Eng.</span>
                      <div className={`w-6 h-6 rounded-md flex items-center justify-center border ${isSelected ? 'bg-primary text-primary-on border-primary' : 'border-outline/30 text-transparent'}`}>
                        <Check className="w-4 h-4" />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 4: Review & Launch */}
        {step === 4 && (
          <div className="space-y-6">
            <h3 className="text-lg font-bold text-on-surface flex items-center gap-2">
              <Rocket className="w-5 h-5 text-primary" />
              Step 4: Review Configuration & Launch
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <h4 className="text-xs font-mono uppercase text-on-surface-variant mb-3">Campaign Summary</h4>
                <div className="space-y-2 text-xs font-mono">
                  <p>Title: <span className="text-on-surface font-semibold">{formData.name}</span></p>
                  <p>Product Domain: <span className="text-primary font-semibold">{formData.productDomain}</span></p>
                  <p>Objective: <span className="text-secondary">{formData.objective}</span></p>
                  <p>Selected Creators: <span className="text-tertiary font-bold">{selectedCreatorIds.length} Creators</span></p>
                  <p>Budget: <span className="text-primary font-bold">${formData.budget.toLocaleString()}</span></p>
                  <p>Dates: <span className="text-on-surface">{formData.startDate} to {formData.endDate}</span></p>
                </div>
              </Card>

              <Card className="bg-primary/5 border-primary/30">
                <h4 className="text-xs font-mono uppercase text-primary mb-3">Database Lifecycle Safeguards</h4>
                <div className="space-y-2 text-xs font-mono text-on-surface-variant">
                  <p className="flex items-center gap-1 text-green-400 font-bold"><CheckCircle className="w-3.5 h-3.5" /> {selectedCreatorIds.length} Selected creators retained in MongoDB</p>
                  <p className="flex items-center gap-1 text-amber-400"><CheckCircle className="w-3.5 h-3.5" /> Unselected comparison records deleted post-launch</p>
                  <p className="flex items-center gap-1 text-blue-400"><CheckCircle className="w-3.5 h-3.5" /> Transaction rollback protection active</p>
                </div>
              </Card>
            </div>
          </div>
        )}

        {/* Wizard Footer Controls */}
        <div className="flex items-center justify-between pt-6 border-t border-outline/20">
          <Button
            variant="ghost"
            isDisabled={step === 1}
            onClick={() => setStep((s) => s - 1)}
            icon={ArrowLeft}
          >
            Back
          </Button>

          {step < 4 ? (
            <Button variant="primary" onClick={handleNextStep} icon={ArrowRight}>
              Next Step
            </Button>
          ) : (
            <Button variant="primary" onClick={handleFinish} icon={Sparkles} className="shadow-glow-primary">
              Create Campaign & Clean Database
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
