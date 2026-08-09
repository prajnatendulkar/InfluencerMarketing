import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { GoogleLogin } from '@react-oauth/google';
import { Sparkles, Mail, Lock, User, Building, ArrowRight, Eye, EyeOff, KeyRound } from 'lucide-react';
import { Input } from '../components/common/Input';
import { Button } from '../components/common/Button';
import { PasswordRequirements } from '../components/common/PasswordRequirements';
import { authService } from '../services/authService';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';

// Strong Password Validation Schema
const strongPasswordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters long')
  .regex(/[A-Z]/, 'Must contain at least 1 uppercase letter')
  .regex(/[a-z]/, 'Must contain at least 1 lowercase letter')
  .regex(/[0-9]/, 'Must contain at least 1 number')
  .regex(/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/, 'Must contain at least 1 special character');

// Validation Schemas
const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  brandName: z.string().min(2, 'Brand Name is required'),
  password: strongPasswordSchema,
});

const resetPasswordSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: strongPasswordSchema,
});

export const AuthPage = () => {
  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'forgot'
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  const [showResetPassword, setShowResetPassword] = useState(false);
  const { login, register, loginWithGoogleToken, setAuthSession } = useAuth();
  const { success, error: toastError } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectPath = location.state?.from?.pathname || '/dashboard';

  // Check URL parameters for Google OAuth callback redirect
  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tokenParam = params.get('token');
    const userParam = params.get('user');
    const errorParam = params.get('error');

    if (errorParam) {
      console.error('[Google OAuth URL Notice]', errorParam);
      toastError(`Google Auth Notice: ${errorParam.replace(/_/g, ' ')}`);
      window.history.replaceState({}, document.title, window.location.pathname);
      return;
    }

    if (tokenParam && userParam) {
      try {
        const parsedUser = JSON.parse(decodeURIComponent(userParam));
        setAuthSession(parsedUser, tokenParam);
        window.history.replaceState({}, document.title, window.location.pathname);

        if (parsedUser.isProfileComplete === false) {
          success('Google authenticated! Please complete your brand profile.');
          navigate('/complete-profile');
        } else {
          success(`Logged in with Google as ${parsedUser.name}!`);
          navigate(redirectPath);
        }
      } catch (err) {
        console.error('Failed to parse URL user parameter:', err);
      }
    }
  }, [navigate, redirectPath, setAuthSession, success, toastError]);

  const loginForm = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const registerForm = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', brandName: '', password: '' },
  });

  const resetForm = useForm({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { email: '', password: '' },
  });

  const watchedRegisterPassword = registerForm.watch('password') || '';
  const watchedResetPassword = resetForm.watch('password') || '';

  const onLoginSubmit = async (data) => {
    try {
      const res = await login(data.email, data.password);
      if (res.user && res.user.isProfileComplete === false) {
        success('Please complete your brand profile to proceed.');
        navigate('/complete-profile');
      } else {
        success(`Welcome back, ${res.user.name}!`);
        navigate(redirectPath);
      }
    } catch (err) {
      toastError(err.message || 'Failed to authenticate');
    }
  };

  const onRegisterSubmit = async (data) => {
    try {
      const res = await register(data.name, data.email, data.password, data.brandName);
      success(`Account created successfully! Welcome, ${res.user.name}.`);
      navigate(redirectPath);
    } catch (err) {
      toastError(err.message || 'Registration failed');
    }
  };

  const onResetSubmit = async (data) => {
    try {
      await authService.resetPassword(data.email, data.password);
      success('Password reset successfully! Please sign in with your new password.');
      setMode('login');
      loginForm.setValue('email', data.email);
    } catch (err) {
      toastError(err.message || 'Failed to reset password');
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      const token = credentialResponse.credential || credentialResponse.code;
      if (!token) {
        throw new Error('Google did not return an authentication token');
      }
      const res = await loginWithGoogleToken(token);
      if (res.isProfileComplete === false || (res.user && res.user.isProfileComplete === false)) {
        success('Google authenticated! Please complete your brand profile.');
        navigate('/complete-profile');
      } else {
        const userName = res.user?.name || 'User';
        success(`Logged in with Google as ${userName}!`);
        navigate(redirectPath);
      }
    } catch (err) {
      console.error('[GoogleLogin] Auth error:', err);
      const errMsg = typeof err === 'string' ? err : (err.message || 'Google authentication failed');
      toastError(errMsg);
    }
  };

  const handleGoogleError = () => {
    toastError('Google Sign-In popup was closed or failed. Trying standard OAuth flow...');
    const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || '/api/v1';
    window.location.href = `${apiBaseUrl}/auth/google`;
  };

  return (
    <div className="w-full bg-surface-container/70 border border-outline/30 rounded-3xl p-6 sm:p-8 shadow-glass backdrop-blur-xl space-y-6">
      {/* Brand Header */}
      <div className="text-center space-y-2">
        <Link to="/" className="inline-flex items-center gap-2 group">
          <div className="w-9 h-9 rounded-xl bg-primary-gradient p-0.5 shadow-glow-primary flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-surface-container-lowest animate-pulse" />
          </div>
          <span className="font-bold text-2xl tracking-tight text-on-surface">
            Influx<span className="text-secondary">AI</span>
          </span>
        </Link>
        <p className="text-xs text-on-surface-variant font-mono">
          {mode === 'login' && 'Sign in to access your AI analytics portal'}
          {mode === 'register' && 'Create your brand account in seconds'}
          {mode === 'forgot' && 'Reset your password'}
        </p>
      </div>

      {/* Mode Switcher Pills */}
      <div className="flex bg-surface-container-high p-1 rounded-xl border border-outline/20">
        <button
          type="button"
          onClick={() => setMode('login')}
          className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${
            mode === 'login' ? 'bg-primary text-primary-on shadow-sm' : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => setMode('register')}
          className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${
            mode === 'register' ? 'bg-primary text-primary-on shadow-sm' : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          Register
        </button>
      </div>

      {/* Official Google OAuth Login Component */}
      <div className="flex justify-center w-full">
        <GoogleLogin
          onSuccess={handleGoogleSuccess}
          onError={handleGoogleError}
          theme="filled_blue"
          shape="circle"
          text="continue_with"
          width="340"
        />
      </div>

      <div className="relative flex items-center justify-center">
        <div className="border-t border-outline/20 w-full" />
        <span className="bg-surface-container px-3 text-[10px] font-mono text-on-surface-variant uppercase">
          Or with Email
        </span>
      </div>

      {/* Login Form */}
      {mode === 'login' && (
        <form onSubmit={loginForm.handleSubmit(onLoginSubmit)} className="space-y-4">
          <Input
            label="Email Address"
            type="email"
            icon={Mail}
            placeholder="your.email@company.com"
            error={loginForm.formState.errors.email?.message}
            {...loginForm.register('email')}
          />
          <Input
            label="Password"
            type={showLoginPassword ? 'text' : 'password'}
            icon={Lock}
            placeholder="••••••••"
            rightElement={
              <button
                type="button"
                onClick={() => setShowLoginPassword((prev) => !prev)}
                className="text-on-surface-variant hover:text-on-surface focus:outline-none transition-colors p-1"
                aria-label={showLoginPassword ? 'Hide password' : 'Show password'}
              >
                {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            }
            error={loginForm.formState.errors.password?.message}
            {...loginForm.register('password')}
          />
          <div className="flex items-center justify-between text-xs font-mono">
            <label className="flex items-center gap-2 text-on-surface-variant cursor-pointer">
              <input type="checkbox" defaultChecked className="rounded border-outline/30 bg-surface-container-lowest text-primary" />
              Remember me
            </label>
            <button
              type="button"
              onClick={() => setMode('forgot')}
              className="text-primary hover:underline"
            >
              Forgot password?
            </button>
          </div>
          <Button
            type="submit"
            variant="primary"
            className="w-full"
            isLoading={loginForm.formState.isSubmitting}
            icon={ArrowRight}
          >
            Sign In to Dashboard
          </Button>
        </form>
      )}

      {/* Register Form */}
      {mode === 'register' && (
        <form onSubmit={registerForm.handleSubmit(onRegisterSubmit)} className="space-y-4">
          <Input
            label="Full Name"
            type="text"
            icon={User}
            placeholder="Jane Doe"
            error={registerForm.formState.errors.name?.message}
            {...registerForm.register('name')}
          />
          <Input
            label="Work Email"
            type="email"
            icon={Mail}
            placeholder="jane.doe@company.com"
            error={registerForm.formState.errors.email?.message}
            {...registerForm.register('email')}
          />
          <Input
            label="Brand / Company Name"
            type="text"
            icon={Building}
            placeholder="Acme Brand Inc."
            error={registerForm.formState.errors.brandName?.message}
            {...registerForm.register('brandName')}
          />
          <div>
            <Input
              label="Password"
              type={showRegisterPassword ? 'text' : 'password'}
              icon={Lock}
              placeholder="••••••••"
              rightElement={
                <button
                  type="button"
                  onClick={() => setShowRegisterPassword((prev) => !prev)}
                  className="text-on-surface-variant hover:text-on-surface focus:outline-none transition-colors p-1"
                  aria-label={showRegisterPassword ? 'Hide password' : 'Show password'}
                >
                  {showRegisterPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              }
              error={registerForm.formState.errors.password?.message}
              {...registerForm.register('password')}
            />
            {/* Real-time Password Requirements Checklist */}
            <PasswordRequirements password={watchedRegisterPassword} />
          </div>
          <Button
            type="submit"
            variant="primary"
            className="w-full"
            isLoading={registerForm.formState.isSubmitting}
            icon={ArrowRight}
          >
            Create Brand Account
          </Button>
        </form>
      )}

      {/* Reset Password / Forgot Password View */}
      {mode === 'forgot' && (
        <form onSubmit={resetForm.handleSubmit(onResetSubmit)} className="space-y-4">
          <p className="text-xs text-on-surface-variant">
            Enter your account email address and a new strong password below to reset your password.
          </p>
          <Input
            label="Registered Email Address"
            type="email"
            icon={Mail}
            placeholder="jane.doe@company.com"
            error={resetForm.formState.errors.email?.message}
            {...resetForm.register('email')}
          />
          <div>
            <Input
              label="New Password"
              type={showResetPassword ? 'text' : 'password'}
              icon={KeyRound}
              placeholder="••••••••"
              rightElement={
                <button
                  type="button"
                  onClick={() => setShowResetPassword((prev) => !prev)}
                  className="text-on-surface-variant hover:text-on-surface focus:outline-none transition-colors p-1"
                  aria-label={showResetPassword ? 'Hide password' : 'Show password'}
                >
                  {showResetPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              }
              error={resetForm.formState.errors.password?.message}
              {...resetForm.register('password')}
            />
            {/* Real-time Password Requirements Checklist */}
            <PasswordRequirements password={watchedResetPassword} />
          </div>
          <Button
            type="submit"
            variant="primary"
            className="w-full"
            isLoading={resetForm.formState.isSubmitting}
            icon={ArrowRight}
          >
            Reset Account Password
          </Button>
          <button
            type="button"
            onClick={() => setMode('login')}
            className="text-xs font-mono text-on-surface-variant hover:text-on-surface w-full text-center mt-2"
          >
            ← Back to Login
          </button>
        </form>
      )}
    </div>
  );
};
