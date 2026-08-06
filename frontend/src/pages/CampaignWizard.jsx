import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Check, ArrowRight, ArrowLeft, Target, DollarSign, Users, SlidersHorizontal, Rocket } from 'lucide-react';
import { Input } from '../components/common/Input';
import { Select } from '../components/common/Select';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { campaignService } from '../services/campaignService';
import { useToast } from '../contexts/ToastContext';

export const CampaignWizard = () => {
  const navigate = useNavigate();
  const { success, error: toastError } = useToast();
  const [step, setStep] = useState(1);

  const todayStr = new Date().toISOString().split('T')[0];
  const defaultEndDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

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
    contentType: 'Instagram Reel',
    minMatchScore: 85,
    minEngagement: 4.5,
    maxCpe: 0.15,
  });

  const updateForm = (key, value) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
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

  const handleFinish = async () => {
    if (!validateStep(1) || !validateStep(2)) return;

    try {
      await campaignService.createCampaign(formData);
      success('Campaign configured successfully! Initiating AI Match Processing...');
      navigate('/ai-processing', { state: { campaign: formData } });
    } catch (e) {
      toastError(e.message || 'Failed to create campaign');
    }
  };

  const steps = [
    { num: 1, title: 'Objectives & Budget', icon: Target },
    { num: 2, title: 'Target Audience', icon: Users },
    { num: 3, title: 'AI Matching Parameters', icon: SlidersHorizontal },
    { num: 4, title: 'Review & Launch', icon: Rocket },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Wizard Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/15 border border-primary/30 text-xs font-mono text-primary">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Lumina Campaign Wizard v2.4</span>
        </div>
        <h1 className="text-3xl font-bold text-on-surface">Create New AI Marketing Campaign</h1>
        <p className="text-xs text-on-surface-variant font-mono">
          Follow the 4-step wizard to setup targeting parameters & automated creator discovery.
        </p>
      </div>

      {/* Step Progress Tracker Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-surface-container/60 border border-outline/20 rounded-2xl p-3 shadow-glass backdrop-blur-md">
        {steps.map((s) => {
          const Icon = s.icon;
          const isActive = step === s.num;
          const isDone = step > s.num;
          return (
            <div
              key={s.num}
              onClick={() => isDone && setStep(s.num)}
              className={`flex items-center gap-3 p-2.5 rounded-xl transition-all cursor-pointer ${
                isActive
                  ? 'bg-primary/20 border border-primary/40 text-primary font-semibold'
                  : isDone
                  ? 'bg-tertiary/10 text-tertiary border border-tertiary/20'
                  : 'text-on-surface-variant opacity-60'
              }`}
            >
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center font-mono text-xs font-bold ${
                  isActive
                    ? 'bg-primary text-primary-on'
                    : isDone
                    ? 'bg-tertiary text-tertiary-on'
                    : 'bg-surface-container-high text-on-surface-variant'
                }`}
              >
                {isDone ? <Check className="w-4 h-4" /> : s.num}
              </div>
              <div className="hidden sm:flex flex-col">
                <span className="text-xs">{s.title}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Step Content Container */}
      <div className="glass-card rounded-3xl p-6 sm:p-8 border border-outline/20 space-y-6">
        {/* STEP 1: Objectives & Budget */}
        {step === 1 && (
          <div className="space-y-6">
            <h3 className="text-lg font-bold text-on-surface flex items-center gap-2">
              <Target className="w-5 h-5 text-primary" />
              Step 1: Campaign Objectives & Budget Allocation
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Campaign Title"
                value={formData.name}
                onChange={(e) => updateForm('name', e.target.value)}
              />
              <Select
                label="Product Domain"
                required
                value={formData.productDomain}
                onChange={(e) => updateForm('productDomain', e.target.value)}
                options={[
                  { label: 'Food', value: 'Food' },
                  { label: 'Fitness', value: 'Fitness' },
                  { label: 'Cosmetics', value: 'Cosmetics' },
                ]}
              />
              <Input
                label="Primary Campaign Objective"
                placeholder="Enter custom campaign objective..."
                value={formData.objective}
                onChange={(e) => updateForm('objective', e.target.value)}
              />
              <Input
                label="Total Campaign Budget ($ USD)"
                type="number"
                icon={DollarSign}
                value={formData.budget}
                onChange={(e) => updateForm('budget', Number(e.target.value))}
              />
              <div className="grid grid-cols-2 gap-2 sm:col-span-2">
                <Input
                  label="Start Date (Min: Today)"
                  type="date"
                  min={todayStr}
                  value={formData.startDate}
                  onChange={(e) => updateForm('startDate', e.target.value)}
                />
                <Input
                  label="End Date"
                  type="date"
                  min={formData.startDate || todayStr}
                  value={formData.endDate}
                  onChange={(e) => updateForm('endDate', e.target.value)}
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: Target Audience */}
        {step === 2 && (
          <div className="space-y-6">
            <h3 className="text-lg font-bold text-on-surface flex items-center gap-2">
              <Users className="w-5 h-5 text-secondary" />
              Step 2: Target Audience & Content Deliverables
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Select
                label="Target Geography"
                value={formData.targetGeography}
                onChange={(e) => updateForm('targetGeography', e.target.value)}
                options={[
                  { label: 'North America & EU', value: 'North America & EU' },
                  { label: 'Global (All Regions)', value: 'Global (All Regions)' },
                  { label: 'Asia Pacific (APAC)', value: 'Asia Pacific (APAC)' },
                  { label: 'Latin America (LATAM)', value: 'Latin America (LATAM)' },
                ]}
              />
              <Select
                label="Deliverable Format"
                value={formData.contentType}
                onChange={(e) => updateForm('contentType', e.target.value)}
                options={[
                  { label: 'Instagram Reel', value: 'Instagram Reel' },
                  { label: 'Instagram Post', value: 'Instagram Post' },
                  { label: 'YouTube Video', value: 'YouTube Video' },
                  { label: 'YouTube Shorts', value: 'YouTube Shorts' },
                  { label: 'Twitter Post', value: 'Twitter Post' },
                  { label: 'Multi-Platform Bundle', value: 'Multi-Platform Bundle' },
                ]}
              />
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

        {/* STEP 3: AI Creator Matching Parameters */}
        {step === 3 && (
          <div className="space-y-6">
            <h3 className="text-lg font-bold text-on-surface flex items-center gap-2">
              <SlidersHorizontal className="w-5 h-5 text-tertiary" />
              Step 3: AI Neural Creator Matching Thresholds
            </h3>

            <div className="space-y-4 font-mono text-xs">
              <div className="space-y-2 p-4 rounded-xl bg-surface-container-high/60 border border-outline/10">
                <div className="flex justify-between">
                  <span className="text-on-surface-variant">Min AI Match Threshold</span>
                  <span className="text-primary font-bold">{formData.minMatchScore}%</span>
                </div>
                <input
                  type="range"
                  min="60"
                  max="98"
                  value={formData.minMatchScore}
                  onChange={(e) => updateForm('minMatchScore', Number(e.target.value))}
                  className="w-full h-2 bg-surface-container-highest rounded-lg appearance-none cursor-pointer accent-primary"
                />
              </div>

              <div className="space-y-2 p-4 rounded-xl bg-surface-container-high/60 border border-outline/10">
                <div className="flex justify-between">
                  <span className="text-on-surface-variant">Min Creator Engagement Rate</span>
                  <span className="text-tertiary font-bold">{formData.minEngagement}%</span>
                </div>
                <input
                  type="range"
                  min="2"
                  max="10"
                  step="0.5"
                  value={formData.minEngagement}
                  onChange={(e) => updateForm('minEngagement', Number(e.target.value))}
                  className="w-full h-2 bg-surface-container-highest rounded-lg appearance-none cursor-pointer accent-tertiary"
                />
              </div>

              <div className="space-y-2 p-4 rounded-xl bg-surface-container-high/60 border border-outline/10">
                <div className="flex justify-between">
                  <span className="text-on-surface-variant">Max Estimated CPE Limit ($)</span>
                  <span className="text-secondary font-bold">${formData.maxCpe}</span>
                </div>
                <input
                  type="range"
                  min="0.05"
                  max="0.50"
                  step="0.01"
                  value={formData.maxCpe}
                  onChange={(e) => updateForm('maxCpe', Number(e.target.value))}
                  className="w-full h-2 bg-surface-container-highest rounded-lg appearance-none cursor-pointer accent-secondary"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: Review & Launch */}
        {step === 4 && (
          <div className="space-y-6">
            <h3 className="text-lg font-bold text-on-surface flex items-center gap-2">
              <Rocket className="w-5 h-5 text-primary" />
              Step 4: Review Configuration & Forecast
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <h4 className="text-xs font-mono uppercase text-on-surface-variant mb-3">Campaign Summary</h4>
                <div className="space-y-2 text-xs font-mono">
                  <p>Title: <span className="text-on-surface font-semibold">{formData.name}</span></p>
                  <p>Product Domain: <span className="text-primary font-semibold">{formData.productDomain}</span></p>
                  <p>Objective: <span className="text-secondary">{formData.objective}</span></p>
                  <p>Deliverable Format: <span className="text-on-surface">{formData.contentType}</span></p>
                  <p>Target Age Range: <span className="text-on-surface">{formData.minAge} - {formData.maxAge} yrs</span></p>
                  <p>Budget: <span className="text-primary font-bold">${formData.budget.toLocaleString()}</span></p>
                  <p>Dates: <span className="text-on-surface">{formData.startDate} to {formData.endDate}</span></p>
                </div>
              </Card>

              <Card className="bg-primary/5 border-primary/30">
                <h4 className="text-xs font-mono uppercase text-primary mb-3">AI Forecasted Performance</h4>
                <div className="space-y-2 text-xs font-mono">
                  <p>Est. Total Reach: <span className="text-tertiary font-bold">14.5M - 18.2M</span></p>
                  <p>Est. ROI Multiplier: <span className="text-tertiary font-bold">5.1x</span></p>
                  <p>Recommended Creators: <span className="text-secondary font-bold">12 Verified Creators</span></p>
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
              Run AI Creator Matching
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
