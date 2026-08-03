import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Home, ArrowLeft } from 'lucide-react';
import { Button } from '../components/common/Button';

export const NotFoundPage = () => {
  return (
    <div className="min-h-screen bg-surface flex flex-col items-center justify-center text-center p-6 space-y-6">
      <div className="w-16 h-16 rounded-2xl bg-primary-gradient p-1 shadow-glow-primary flex items-center justify-center">
        <Sparkles className="w-8 h-8 text-surface-container-lowest animate-pulse" />
      </div>

      <div className="space-y-2">
        <h1 className="text-6xl font-extrabold font-mono text-primary">404</h1>
        <h2 className="text-2xl font-bold text-on-surface">Page Not Found</h2>
        <p className="text-xs text-on-surface-variant font-mono max-w-sm mx-auto">
          The page or neural endpoint you are searching for does not exist or has been relocated.
        </p>
      </div>

      <div className="flex items-center gap-3">
        <Link to="/dashboard">
          <Button variant="primary" icon={Home}>
            Back to Dashboard
          </Button>
        </Link>
      </div>
    </div>
  );
};
