import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { ThemeProvider } from './contexts/ThemeContext';
import { AuthProvider } from './contexts/AuthContext';
import { ToastProvider } from './contexts/ToastContext';

import { MainLayout } from './layouts/MainLayout';
import { AuthLayout } from './layouts/AuthLayout';
import { PublicLayout } from './layouts/PublicLayout';
import { ProtectedRoute } from './components/auth/ProtectedRoute';

import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { CompleteProfilePage } from './pages/CompleteProfilePage';
import { AcceptInvitationPage } from './pages/AcceptInvitationPage';
import { MainDashboard } from './pages/MainDashboard';
import { InfluencerRecommendations } from './pages/InfluencerRecommendations';
import { InfluencerDetails } from './pages/InfluencerDetails';
import { CompareInfluencers } from './pages/CompareInfluencers';
import { CampaignWizard } from './pages/CampaignWizard';
import { AIProcessingScreen } from './pages/AIProcessingScreen';
import { CampaignReportSummary } from './pages/CampaignReportSummary';
import { PlatformAnalytics } from './pages/PlatformAnalytics';
import { UserProfile } from './pages/UserProfile';
import { AdminConsole } from './pages/AdminConsole';
import { NotFoundPage } from './pages/NotFoundPage';

// Standalone Resource & Legal Pages
import { ApiDocumentationPage } from './pages/ApiDocumentationPage';
import { CreatorMatchingGuidePage } from './pages/CreatorMatchingGuidePage';
import { EnterprisePricingPage } from './pages/EnterprisePricingPage';
import { SystemStatusPage } from './pages/SystemStatusPage';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';
import { TermsOfServicePage } from './pages/TermsOfServicePage';
import { SecurityCompliancePage } from './pages/SecurityCompliancePage';
import { CookieSettingsPage } from './pages/CookieSettingsPage';

import { ErrorBoundary } from './components/common/ErrorBoundary';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '434839108340-u40rq343oduj80p0gb6uvscenuk8hm6r.apps.googleusercontent.com';

export function App() {
  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <ThemeProvider>
        <AuthProvider>
          <ToastProvider>
            <ErrorBoundary>
              <BrowserRouter>
                <Routes>
                  {/* ========================================================================= */}
                  {/* 1. STANDALONE PUBLIC LANDING PAGE (Renders its own dedicated Landing Header) */}
                  {/* ========================================================================= */}
                  <Route path="/" element={<LandingPage />} />

                  {/* ========================================================================= */}
                  {/* 2. PUBLIC RESOURCE & LEGAL PAGES (PublicLayout: 1x App Navbar + Content + Footer, NO SIDEBAR) */}
                  {/* ========================================================================= */}
                  <Route element={<PublicLayout />}>
                    <Route path="/api-documentation" element={<ApiDocumentationPage />} />
                    <Route path="/creator-matching-guide" element={<CreatorMatchingGuidePage />} />
                    <Route path="/enterprise-pricing" element={<EnterprisePricingPage />} />
                    <Route path="/system-status" element={<SystemStatusPage />} />
                    <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
                    <Route path="/terms-of-service" element={<TermsOfServicePage />} />
                    <Route path="/security-compliance" element={<SecurityCompliancePage />} />
                    <Route path="/cookie-settings" element={<CookieSettingsPage />} />
                  </Route>

                  {/* Public Authentication Pages (Floating Auth Modal Layout) */}
                  <Route element={<AuthLayout />}>
                    <Route path="/login" element={<AuthPage />} />
                    <Route path="/register" element={<AuthPage />} />
                    <Route path="/accept-invite/:token" element={<AcceptInvitationPage />} />
                  </Route>

                  {/* ========================================================================= */}
                  {/* 3. PROTECTED ROUTES (ProtectedRoute -> MainLayout: App Navbar + Sidebar + Content + Footer) */}
                  {/* ========================================================================= */}
                  <Route element={<ProtectedRoute />}>
                    <Route element={<AuthLayout />}>
                      <Route path="/complete-profile" element={<CompleteProfilePage />} />
                    </Route>

                    <Route element={<MainLayout />}>
                      <Route path="/dashboard" element={<MainDashboard />} />
                      <Route path="/recommendations" element={<InfluencerRecommendations />} />
                      <Route path="/influencers/:id" element={<InfluencerDetails />} />
                      <Route path="/compare" element={<CompareInfluencers />} />
                      <Route path="/campaigns/new" element={<CampaignWizard />} />
                      <Route path="/ai-processing" element={<AIProcessingScreen />} />
                      <Route path="/reports/:id" element={<CampaignReportSummary />} />
                      <Route path="/analytics" element={<PlatformAnalytics />} />
                      <Route path="/profile" element={<UserProfile />} />
                    </Route>
                  </Route>

                  {/* ========================================================================= */}
                  {/* 4. ADMIN PROTECTED ROUTES (Require Authenticated User with Admin Role) */}
                  {/* ========================================================================= */}
                  <Route element={<ProtectedRoute requireAdmin={true} />}>
                    <Route element={<MainLayout />}>
                      <Route path="/admin" element={<AdminConsole />} />
                    </Route>
                  </Route>

                  {/* ========================================================================= */}
                  {/* 5. 404 CATCH-ALL ROUTE */}
                  {/* ========================================================================= */}
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </BrowserRouter>
            </ErrorBoundary>
          </ToastProvider>
        </AuthProvider>
      </ThemeProvider>
    </GoogleOAuthProvider>
  );
}

export default App;
