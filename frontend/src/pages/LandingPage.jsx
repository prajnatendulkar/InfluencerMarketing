import React from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Zap,
  TrendingUp,
  Search,
  CheckCircle2,
  BarChart3,
  Cpu,
} from 'lucide-react';
import { Button } from '../components/common/Button';
import { Footer } from '../components/layout/Footer';
import { influencerService } from '../services/influencerService';
import { MatchScorePill } from '../components/common/MatchScorePill';

export const LandingPage = () => {
  const [influencers, setInfluencers] = React.useState([]);
  React.useEffect(() => {
    influencerService.getInfluencers()
      .then(setInfluencers)
      .catch(() => setInfluencers([]));
  }, []);
  return (
    <div className="min-h-screen bg-surface text-on-surface flex flex-col selection:bg-primary/20">
      {/* Header / Navbar */}
      <header className="sticky top-0 z-50 bg-surface/80 backdrop-blur-xl border-b border-outline/20">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-primary-gradient p-0.5 shadow-glow-primary flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-surface-container-lowest" />
            </div>
            <span className="font-bold text-xl tracking-tight text-on-surface">
              Influx<span className="text-secondary">AI</span>
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-xs font-mono font-medium uppercase tracking-wider text-on-surface-variant">
            <a href="#features" className="hover:text-primary transition-colors">Features</a>
            <a href="#creators" className="hover:text-primary transition-colors">AI Engine</a>
            <a href="#pricing" className="hover:text-primary transition-colors">Pricing</a>
            <a href="#testimonials" className="hover:text-primary transition-colors">Case Studies</a>
          </nav>

          <div className="flex items-center gap-3">
            <Link to="/login">
              <Button variant="ghost" size="sm">Sign In</Button>
            </Link>
            <Link to="/register">
              <Button variant="primary" size="sm">Get Started Free</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-20 pb-24 px-6 overflow-hidden text-center">
        {/* Background glow orbs */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[120px] pointer-events-none animate-ai-pulse" />

        <div className="max-w-4xl mx-auto relative z-10 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/15 border border-primary/30 text-xs font-mono font-medium text-primary">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Next-Gen Creator Intelligence Platform</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-on-surface leading-[1.15]">
            Maximize Influencer ROI with <br />
            <span className="text-gradient-primary">Predictive AI Analytics</span>
          </h1>

          <p className="text-base sm:text-lg text-on-surface-variant max-w-2xl mx-auto leading-relaxed">
            Discover verified creators, run automated multi-step campaigns, and forecast engagement performance with enterprise precision.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <Link to="/dashboard">
              <Button variant="primary" size="lg" icon={ArrowRight}>
                Explore Live Demo
              </Button>
            </Link>
            <Link to="/campaigns/new">
              <Button variant="secondary" size="lg" icon={Cpu}>
                Launch AI Wizard
              </Button>
            </Link>
          </div>

          {/* Metric Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-16 max-w-4xl mx-auto">
            <div className="p-4 rounded-xl bg-surface-container/60 border border-outline/20 backdrop-blur-md">
              <div className="text-2xl font-bold font-mono text-primary">50K+</div>
              <div className="text-xs text-on-surface-variant font-mono mt-1">Creators Audited</div>
            </div>
            <div className="p-4 rounded-xl bg-surface-container/60 border border-outline/20 backdrop-blur-md">
              <div className="text-2xl font-bold font-mono text-secondary">4.8x</div>
              <div className="text-xs text-on-surface-variant font-mono mt-1">Average Campaign ROI</div>
            </div>
            <div className="p-4 rounded-xl bg-surface-container/60 border border-outline/20 backdrop-blur-md">
              <div className="text-2xl font-bold font-mono text-tertiary">99.2%</div>
              <div className="text-xs text-on-surface-variant font-mono mt-1">Fraud Detection Accuracy</div>
            </div>
            <div className="p-4 rounded-xl bg-surface-container/60 border border-outline/20 backdrop-blur-md">
              <div className="text-2xl font-bold font-mono text-on-surface">$120M+</div>
              <div className="text-xs text-on-surface-variant font-mono mt-1">Tracked Ad Spend</div>
            </div>
          </div>
        </div>
      </section>

      {/* Showcase Grid */}
      <section id="creators" className="py-20 px-6 bg-surface-container-lowest/50 border-y border-outline/15">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center space-y-3">
            <h2 className="text-xs font-mono uppercase tracking-widest text-secondary font-semibold">AI Match Engine</h2>
            <h3 className="text-2xl sm:text-3xl font-bold text-on-surface">Top Neural Matched Influencers</h3>
            <p className="text-xs sm:text-sm text-on-surface-variant max-w-xl mx-auto">
              Our proprietary LLM evaluates audience demographics, historical ROI, and brand alignment in milliseconds.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {influencers && influencers.slice(0, 3).map((inf) => (
              <div key={inf.id} className="glass-card rounded-2xl p-5 border border-outline/20 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <img src={inf.avatar} alt={inf.name} className="w-14 h-14 rounded-full object-cover border-2 border-primary/30" />
                    <MatchScorePill score={inf.matchScore} size="sm" />
                  </div>
                  <h4 className="font-bold text-base text-on-surface">{inf.name}</h4>
                  <p className="text-xs font-mono text-on-surface-variant">{inf.handle} • {inf.platform}</p>

                  <div className="mt-4 pt-4 border-t border-outline/10 grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="text-[10px] font-mono text-on-surface-variant uppercase">Followers</span>
                      <p className="font-bold font-mono text-on-surface">{inf.followers}</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-mono text-on-surface-variant uppercase">Engagement</span>
                      <p className="font-bold font-mono text-tertiary">{typeof inf.engagementRate === 'number' ? `${inf.engagementRate.toFixed(2)}%` : (inf.engagementRate || 'N/A')}</p>
                    </div>
                  </div>
                </div>

                <Link to={`/influencers/${inf.id}`} className="mt-6">
                  <Button variant="secondary" size="sm" className="w-full">
                    Inspect Neural Profile
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Feature Cards */}
      <section id="features" className="py-20 px-6">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center space-y-3">
            <h2 className="text-xs font-mono uppercase tracking-widest text-primary font-semibold">Features</h2>
            <h3 className="text-2xl sm:text-3xl font-bold text-on-surface">Architected for High Performance</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-surface-container/60 border border-outline/20">
              <div className="p-3 w-fit rounded-xl bg-primary/15 text-primary mb-4">
                <Search className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-lg text-on-surface mb-2">Multi-Filter Discovery</h4>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                Filter creators by niche, authenticity index, audience geography, and estimated cost per engagement.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-surface-container/60 border border-outline/20">
              <div className="p-3 w-fit rounded-xl bg-secondary/15 text-secondary mb-4">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-lg text-on-surface mb-2">Audience Fraud Audit</h4>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                Filter out bot networks and fake followers using real-time comment velocity analysis.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-surface-container/60 border border-outline/20">
              <div className="p-3 w-fit rounded-xl bg-tertiary/15 text-tertiary mb-4">
                <BarChart3 className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-lg text-on-surface mb-2">Live Campaign Reports</h4>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                Track spend against reach, impressions, and conversion events in real time.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <Footer />
    </div>
  );
};
