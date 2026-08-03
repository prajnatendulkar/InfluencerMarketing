import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Sparkles, Building, Lock, Globe, Briefcase, Users, ArrowRight } from 'lucide-react';
import { Input } from '../components/common/Input';
import { Select } from '../components/common/Select';
import { Button } from '../components/common/Button';
import { Avatar } from '../components/common/Avatar';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';

const profileSchema = z
  .object({
    companyName: z.string().min(2, 'Company Name is required'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string().min(6, 'Please confirm your password'),
    website: z.string().optional(),
    industry: z.string().optional(),
    companySize: z.string().optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const CompleteProfilePage = () => {
  const { user, completeBrandProfile } = useAuth();
  const { success, error: toastError } = useToast();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      companyName: '',
      password: '',
      confirmPassword: '',
      website: '',
      industry: 'Enterprise Software & AI',
      companySize: '11-50 employees',
    },
  });

  const onSubmit = async (data) => {
    try {
      await completeBrandProfile({
        companyName: data.companyName,
        password: data.password,
        website: data.website,
        industry: data.industry,
        companySize: data.companySize,
      });
      success('Brand profile completed! Welcome to InfluxAI.');
      navigate('/dashboard');
    } catch (err) {
      toastError(err.message || 'Failed to complete profile');
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto bg-surface-container/70 border border-outline/30 rounded-3xl p-6 sm:p-8 shadow-glass backdrop-blur-xl space-y-6">
      {/* Brand Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/15 border border-primary/30 text-xs font-mono text-primary">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Step 2 of 2: Brand Profile Setup</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-on-surface">Complete Your Brand Profile</h1>
        <p className="text-xs text-on-surface-variant font-mono">
          Set up your organization & password to enable both Google and Email login
        </p>
      </div>

      {/* Authenticated Google Account Info */}
      <div className="flex items-center gap-4 p-4 rounded-2xl bg-surface-container-high/60 border border-outline/10">
        <Avatar src={user?.avatar} name={user?.name} size="lg" verified />
        <div className="space-y-0.5">
          <p className="text-xs font-mono text-on-surface-variant uppercase">Google Account Authenticated</p>
          <p className="font-bold text-sm text-on-surface">{user?.name}</p>
          <p className="text-xs font-mono text-primary">{user?.email}</p>
        </div>
      </div>

      {/* Profile Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Required Fields Section */}
        <div className="space-y-4">
          <h3 className="text-xs font-mono uppercase tracking-wider text-secondary font-semibold">
            Required Account Information
          </h3>

          <Input
            label="Company / Brand Name *"
            icon={Building}
            placeholder="e.g. Lumina Tech Inc."
            error={errors.companyName?.message}
            {...register('companyName')}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Account Password *"
              type="password"
              icon={Lock}
              placeholder="••••••••"
              error={errors.password?.message}
              helperText="Enables Email login for this account"
              {...register('password')}
            />

            <Input
              label="Confirm Password *"
              type="password"
              icon={Lock}
              placeholder="••••••••"
              error={errors.confirmPassword?.message}
              {...register('confirmPassword')}
            />
          </div>
        </div>

        {/* Optional Fields Section */}
        <div className="space-y-4 pt-2 border-t border-outline/10">
          <h3 className="text-xs font-mono uppercase tracking-wider text-on-surface-variant font-semibold">
            Optional Organization Details
          </h3>

          <Input
            label="Company Website"
            icon={Globe}
            placeholder="https://luminatech.io"
            error={errors.website?.message}
            {...register('website')}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Industry"
              icon={Briefcase}
              {...register('industry')}
              options={[
                { label: 'Enterprise Software & AI', value: 'Enterprise Software & AI' },
                { label: 'E-Commerce & Retail', value: 'E-Commerce & Retail' },
                { label: 'FinTech & Web3', value: 'FinTech & Web3' },
                { label: 'Health & Wellness', value: 'Health & Wellness' },
                { label: 'Consumer Electronics', value: 'Consumer Electronics' },
              ]}
            />

            <Select
              label="Company Size"
              icon={Users}
              {...register('companySize')}
              options={[
                { label: '1-10 employees', value: '1-10 employees' },
                { label: '11-50 employees', value: '11-50 employees' },
                { label: '51-200 employees', value: '51-200 employees' },
                { label: '201-500 employees', value: '201-500 employees' },
                { label: '500+ employees', value: '500+ employees' },
              ]}
            />
          </div>
        </div>

        <Button
          type="submit"
          variant="primary"
          className="w-full mt-4 shadow-glow-primary"
          size="lg"
          isLoading={isSubmitting}
          icon={ArrowRight}
        >
          Complete Profile & Access Dashboard
        </Button>
      </form>
    </div>
  );
};
