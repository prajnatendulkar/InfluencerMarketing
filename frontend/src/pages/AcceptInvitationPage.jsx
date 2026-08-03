import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import { Building, ShieldCheck, Mail, User, Lock, AlertTriangle, CheckCircle, ArrowRight, RefreshCw } from 'lucide-react';
import { Input } from '../components/common/Input';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { useToast } from '../contexts/ToastContext';
import { useAuth } from '../contexts/AuthContext';
import { getInvitationDetails, acceptInvitationPayload } from '../services/teamService';

export const AcceptInvitationPage = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const { success, error: toastError } = useToast();
  const { setAuthSession } = useAuth();

  const [loading, setLoading] = useState(true);
  const [statusState, setStatusState] = useState('loading'); // 'loading' | 'valid' | 'expired' | 'accepted' | 'not_found' | 'error'
  const [invitation, setInvitation] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  // Form State
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authMethod, setAuthMethod] = useState('email'); // 'email' | 'google'

  useEffect(() => {
    const verifyToken = async () => {
      if (!token) {
        setStatusState('not_found');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const res = await getInvitationDetails(token);
        if (res.status === 'valid') {
          setInvitation(res.invitation);
          setName(res.invitation.name || '');
          setStatusState('valid');
        } else if (res.status === 'expired') {
          setStatusState('expired');
        } else if (res.status === 'accepted') {
          setStatusState('accepted');
        } else if (res.status === 'not_found') {
          setStatusState('not_found');
        } else {
          setStatusState('error');
          setErrorMessage(res.message || 'Failed to validate invitation');
        }
      } catch (err) {
        console.error('[AcceptInvitationPage] Validation error:', err);
        setStatusState('error');
        setErrorMessage(typeof err === 'string' ? err : err?.message || 'Server connection failed');
      } finally {
        setLoading(false);
      }
    };

    verifyToken();
  }, [token]);

  const handleEmailAccept = async (e) => {
    e.preventDefault();
    if (!password || password.length < 6) {
      toastError('Password must be at least 6 characters');
      return;
    }
    if (password !== confirmPassword) {
      toastError('Passwords do not match');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await acceptInvitationPayload({
        token,
        name,
        password,
      });

      setAuthSession(res.user, res.accessToken);
      success(`Welcome to ${invitation.brandName}! Invitation accepted.`);
      navigate('/dashboard');
    } catch (err) {
      console.error('[AcceptInvitationPage] Accept error:', err);
      toastError(typeof err === 'string' ? err : err?.message || 'Failed to accept invitation');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    if (!credentialResponse.credential) {
      toastError('Google authentication failed');
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await acceptInvitationPayload({
        token,
        googleCredential: credentialResponse.credential,
      });
      setAuthSession(res.user, res.accessToken);
      success(`Welcome to ${invitation.brandName}! Invitation accepted.`);
      navigate('/dashboard');
    } catch (err) {
      console.error('[AcceptInvitationPage] Google Accept error:', err);
      toastError(typeof err === 'string' ? err : err?.message || 'Failed to accept invitation via Google');
    } finally {
      setIsSubmitting(false);
    }
  };

  // 1. Loading State
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface p-4">
        <div className="glass-card p-8 rounded-2xl border border-outline/20 text-center space-y-4 max-w-md w-full animate-pulse">
          <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center mx-auto text-primary">
            <RefreshCw className="w-6 h-6 animate-spin" />
          </div>
          <h2 className="text-xl font-bold text-on-surface">Validating Invitation...</h2>
          <p className="text-xs text-on-surface-variant font-mono">Verifying secure token with Lumina Auth Service</p>
        </div>
      </div>
    );
  }

  // 2. Token Not Found State
  if (statusState === 'not_found') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface p-4">
        <div className="glass-card p-8 rounded-2xl border border-outline/20 text-center space-y-6 max-w-md w-full">
          <div className="w-16 h-16 rounded-2xl bg-error/10 text-error flex items-center justify-center mx-auto">
            <AlertTriangle className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-on-surface">Invitation Not Found</h2>
            <p className="text-sm text-on-surface-variant mt-2">
              This invitation link is invalid or has been removed. Please ask your Brand Owner for a new invite.
            </p>
          </div>
          <Button variant="primary" className="w-full" onClick={() => navigate('/login')}>
            Go to Sign In
          </Button>
        </div>
      </div>
    );
  }

  // 3. Expired State
  if (statusState === 'expired') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface p-4">
        <div className="glass-card p-8 rounded-2xl border border-outline/20 text-center space-y-6 max-w-md w-full">
          <div className="w-16 h-16 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center mx-auto">
            <AlertTriangle className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-on-surface">Invitation Expired</h2>
            <p className="text-sm text-on-surface-variant mt-2">
              This invitation link has expired. Invitations remain active for 7 days. Please request a new invite from your team manager.
            </p>
          </div>
          <div className="flex gap-3">
            <Button variant="secondary" className="flex-1" onClick={() => navigate('/')}>
              Home Page
            </Button>
            <Button variant="primary" className="flex-1" onClick={() => navigate('/login')}>
              Sign In
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // 4. Already Accepted State
  if (statusState === 'accepted') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface p-4">
        <div className="glass-card p-8 rounded-2xl border border-outline/20 text-center space-y-6 max-w-md w-full">
          <div className="w-16 h-16 rounded-2xl bg-secondary/10 text-secondary flex items-center justify-center mx-auto">
            <CheckCircle className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-on-surface">Invitation Already Accepted</h2>
            <p className="text-sm text-on-surface-variant mt-2">
              This team invitation has already been accepted. You can sign in to access your brand workspace.
            </p>
          </div>
          <Button variant="primary" className="w-full" onClick={() => navigate('/login')}>
            Go to Sign In
          </Button>
        </div>
      </div>
    );
  }

  // 5. Generic Error State
  if (statusState === 'error') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface p-4">
        <div className="glass-card p-8 rounded-2xl border border-outline/20 text-center space-y-6 max-w-md w-full">
          <div className="w-16 h-16 rounded-2xl bg-error/10 text-error flex items-center justify-center mx-auto">
            <AlertTriangle className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-on-surface">Unable to Load Invitation</h2>
            <p className="text-sm text-error mt-2">{errorMessage}</p>
          </div>
          <Button variant="primary" className="w-full" onClick={() => window.location.reload()}>
            Retry Connection
          </Button>
        </div>
      </div>
    );
  }

  // 6. Valid Invitation State (Acceptance Form)
  return (
    <div className="min-h-screen flex items-center justify-center bg-surface p-4 py-12">
      <div className="glass-card rounded-2xl p-6 sm:p-8 border border-outline/20 space-y-6 max-w-md w-full shadow-2xl">
        {/* Header Header */}
        <div className="text-center space-y-2 pb-6 border-b border-outline/10">
          <div className="w-14 h-14 rounded-2xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center mx-auto mb-3">
            <Building className="w-7 h-7" />
          </div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-primary font-semibold">
            Team Member Invitation
          </span>
          <h1 className="text-2xl font-bold text-on-surface">You're Invited!</h1>
          <p className="text-xs text-on-surface-variant font-mono">
            Join <span className="text-on-surface font-semibold">{invitation?.brandName}</span> workspace
          </p>
        </div>

        {/* Invitation Metadata Details */}
        <div className="p-4 rounded-xl bg-surface-container-high/60 border border-outline/10 space-y-3 font-mono text-xs">
          <div className="flex justify-between items-center">
            <span className="text-on-surface-variant">Invited By:</span>
            <span className="font-semibold text-on-surface">{invitation?.inviterName}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-on-surface-variant">Assigned Role:</span>
            <Badge variant="primary" size="sm" className="capitalize">
              {invitation?.role}
            </Badge>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-on-surface-variant">Target Email:</span>
            <span className="font-mono text-on-surface text-[11px]">{invitation?.email}</span>
          </div>
        </div>

        {/* Auth Method Toggle */}
        <div className="flex bg-surface-container p-1 rounded-xl border border-outline/20">
          <button
            type="button"
            onClick={() => setAuthMethod('email')}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              authMethod === 'email' ? 'bg-primary text-primary-on shadow-sm' : 'text-on-surface-variant'
            }`}
          >
            Create Password
          </button>
          <button
            type="button"
            onClick={() => setAuthMethod('google')}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              authMethod === 'google' ? 'bg-primary text-primary-on shadow-sm' : 'text-on-surface-variant'
            }`}
          >
            Continue with Google
          </button>
        </div>

        {/* Auth Method 1: Email & Password */}
        {authMethod === 'email' && (
          <form onSubmit={handleEmailAccept} className="space-y-4">
            <Input
              label="Full Name"
              icon={User}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
              required
            />
            <Input
              label="Create Password"
              type="password"
              icon={Lock}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              required
            />
            <Input
              label="Confirm Password"
              type="password"
              icon={Lock}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter password"
              required
            />

            <Button type="submit" variant="primary" className="w-full" disabled={isSubmitting} icon={ArrowRight}>
              {isSubmitting ? 'Joining Workspace...' : 'Accept Invitation & Join'}
            </Button>
          </form>
        )}

        {/* Auth Method 2: Google OAuth */}
        {authMethod === 'google' && (
          <div className="space-y-4 text-center py-2">
            <p className="text-xs text-on-surface-variant font-mono">
              Sign in with your Google account ({invitation?.email}) to automatically link your team seat.
            </p>
            <div className="flex justify-center">
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={() => toastError('Google Sign-In was cancelled or failed')}
                useOneTap
              />
            </div>
          </div>
        )}

        <div className="text-center pt-2">
          <p className="text-[11px] text-on-surface-variant font-mono">
            Already have an account?{' '}
            <Link to="/login" className="text-primary hover:underline">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default AcceptInvitationPage;
