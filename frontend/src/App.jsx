import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { ThemeProvider } from './contexts/ThemeContext';
import { AuthProvider } from './contexts/AuthContext';
import { ToastProvider } from './contexts/ToastContext';

import { MainLayout } from './layouts/MainLayout';
import { AuthLayout } from './layouts/AuthLayout';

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
                {/* Public Landing Page */}
                <Route path="/" element={<LandingPage />} />

                {/* Authentication Routes */}
                <Route element={<AuthLayout />}>
                  <Route path="/login" element={<AuthPage />} />
                  <Route path="/register" element={<AuthPage />} />
                  <Route path="/complete-profile" element={<CompleteProfilePage />} />
                  <Route path="/accept-invite/:token" element={<AcceptInvitationPage />} />
                </Route>

                {/* Main Application Routes */}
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
                  <Route path="/admin" element={<AdminConsole />} />
                </Route>

                {/* 404 Route */}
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
