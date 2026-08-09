import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Sparkles } from 'lucide-react';

export const ProtectedRoute = ({ requireAdmin = false }) => {
  const { user, isAuthenticated, loading } = useAuth();
  const location = useLocation();

  // 1. Render authentication verification spinner during token initialization (NO PAGE FLASH)
  if (loading) {
    return (
      <div className="min-h-screen bg-surface-container-lowest flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-primary-gradient p-0.5 shadow-glow-primary flex items-center justify-center animate-spin">
          <Sparkles className="w-6 h-6 text-surface-container-lowest" />
        </div>
        <p className="text-xs font-mono text-on-surface-variant animate-pulse">
          Verifying secure authentication session...
        </p>
      </div>
    );
  }

  // 2. Unauthenticated access -> Redirect to /login with state preserving original location
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // 3. Admin Role Enforcement
  if (requireAdmin) {
    const userRole = (user.role || '').toLowerCase();
    const isAdmin = userRole === 'admin' || userRole === 'owner' || userRole === 'brand_manager';

    if (!isAdmin) {
      return <Navigate to="/dashboard" replace />;
    }
  }

  // 4. Authenticated & Authorized -> Render private route children
  return <Outlet />;
};
