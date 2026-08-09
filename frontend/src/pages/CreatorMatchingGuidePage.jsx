import React from 'react';
import { BookOpen, CheckCircle2, Info } from 'lucide-react';
import { Badge } from '../components/common/Badge';

export const CreatorMatchingGuidePage = () => {
  return (
    <div className="space-y-8 pb-16">
      {/* Top Header */}
      <div>
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-tertiary/10 border border-tertiary/20 text-tertiary">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-on-surface">Creator Matching Guide</h1>
            <p className="text-xs font-mono text-on-surface-variant mt-0.5">
              Find creators whose audience, content and performance align with your campaign.
            </p>
          </div>
        </div>
      </div>

      {/* Matching Pipeline Flow */}
      <div className="p-6 rounded-3xl bg-surface-container/70 border border-outline/20 shadow-glass backdrop-blur-xl space-y-4">
        <h2 className="text-base font-bold text-on-surface">How Creator Matching Works</h2>
        <p className="text-xs font-mono text-on-surface-variant leading-relaxed">
          InfluxAI evaluates creators using campaign requirements, product domain relevance, creator metrics, and audience engagement parameters.
        </p>

        <div className="p-4 rounded-2xl bg-surface-container-high/40 border border-outline/10 font-mono text-xs text-center flex flex-wrap items-center justify-center gap-2 text-primary">
          <span className="bg-surface-container px-2.5 py-1 rounded-xl border border-outline/20">Campaign Requirements</span>
          <span>→</span>
          <span className="bg-surface-container px-2.5 py-1 rounded-xl border border-outline/20">Product Domain</span>
          <span>→</span>
          <span className="bg-surface-container px-2.5 py-1 rounded-xl border border-outline/20 font-bold text-secondary">YouTube Category</span>
          <span>→</span>
          <span className="bg-surface-container px-2.5 py-1 rounded-xl border border-outline/20">View-Based Engagement</span>
          <span>→</span>
          <span className="bg-emerald-500/20 text-emerald-400 px-2.5 py-1 rounded-xl border border-emerald-500/30 font-bold">Creator Match</span>
        </div>
      </div>

      {/* Mandatory Product Domains */}
      <div className="p-6 rounded-3xl bg-surface-container/70 border border-outline/20 shadow-glass space-y-4">
        <h2 className="text-base font-bold text-on-surface">Product Domains</h2>
        <p className="text-xs font-mono text-on-surface-variant">
          Campaign creation enforces mandatory product domain selection. The recommendation engine classifies YouTube channels into one of these 3 supported domains:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs">
          <div className="p-4 rounded-2xl bg-surface-container-high/40 border border-outline/10 space-y-2">
            <Badge variant="primary">Food Domain</Badge>
            <ul className="text-on-surface-variant space-y-1 text-[11px] pt-1">
              <li>• Cooking & Recipe Tutorials</li>
              <li>• Restaurant & Street Food Reviews</li>
              <li>• Nutrition & Diet Lifestyle</li>
              <li>• Baking & Culinary Arts</li>
            </ul>
          </div>

          <div className="p-4 rounded-2xl bg-surface-container-high/40 border border-outline/10 space-y-2">
            <Badge variant="secondary">Fitness Domain</Badge>
            <ul className="text-on-surface-variant space-y-1 text-[11px] pt-1">
              <li>• Gym & Bodybuilding Workouts</li>
              <li>• Personal Training & At-Home Exercises</li>
              <li>• Athletic Sports & Endurance</li>
              <li>• Health & Wellness Coaching</li>
            </ul>
          </div>

          <div className="p-4 rounded-2xl bg-surface-container-high/40 border border-outline/10 space-y-2">
            <Badge variant="surface">Cosmetics Domain</Badge>
            <ul className="text-on-surface-variant space-y-1 text-[11px] pt-1">
              <li>• Makeup Transformation Tutorials</li>
              <li>• Skincare Routines & Reviews</li>
              <li>• Haircare & Styling Techniques</li>
              <li>• Beauty & Cosmetic Products</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Engagement Rate Formula */}
      <div className="p-6 rounded-3xl bg-surface-container/70 border border-outline/20 shadow-glass space-y-3">
        <h2 className="text-base font-bold text-on-surface">Unified View-Based Engagement Formula</h2>
        <p className="text-xs font-mono text-on-surface-variant leading-relaxed">
          InfluxAI enforces one consistent, view-based engagement formula for every YouTube creator across the entire platform:
        </p>
        <pre className="p-4 rounded-2xl bg-surface-container-lowest border border-outline/20 font-mono text-xs text-primary font-bold overflow-x-auto text-center">
          Engagement Rate (%) = ((Average Likes + Average Comments) / Average Views) × 100
        </pre>
        <p className="text-xs font-mono text-on-surface-variant leading-relaxed">
          Using view-based engagement eliminates discrepancies caused by inactive subscribers, accurately reflecting how viewers interact with the creator's uploads.
        </p>
      </div>

      {/* Choosing the Right Creator */}
      <div className="p-6 rounded-3xl bg-surface-container/70 border border-outline/20 shadow-glass space-y-4 font-mono text-xs">
        <h2 className="text-base font-bold text-on-surface">Choosing the Right Creator</h2>
        <div className="p-4 rounded-2xl bg-surface-container-high/40 border border-outline/10 space-y-2">
          <div className="flex items-center gap-2 text-emerald-400 font-bold">
            <CheckCircle2 className="w-4 h-4" />
            <span>Optimal Creator Formula</span>
          </div>
          <p className="text-on-surface-variant text-[11px] leading-relaxed">
            High Product Domain Relevance + Strong View-Based Engagement + Consistent Upload Views + Target Age Range (14–100) = <strong>Strong Creator Candidate</strong>.
          </p>
        </div>
      </div>

      {/* Algorithmic Methodology Notice */}
      <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3 font-mono text-xs text-amber-300">
        <Info className="w-5 h-5 shrink-0 mt-0.5" />
        <p className="leading-relaxed text-[11px]">
          <strong>Matching System Methodology:</strong> The current creator matching implementation uses rule-based, keyword, and category-based dictionary matching derived from YouTube Data API v3 metadata. Machine learning or deep learning models are not currently used for creator selection.
        </p>
      </div>
    </div>
  );
};
