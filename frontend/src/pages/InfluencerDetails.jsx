import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Sparkles,
  MapPin,
  ShieldCheck,
  Heart,
  MessageCircle,
  TrendingUp,
  Plus,
  GitCompare,
  ArrowLeft,
} from 'lucide-react';
import { Button } from '../components/common/Button';
import { MatchScorePill } from '../components/common/MatchScorePill';
import { Avatar } from '../components/common/Avatar';
import { Badge } from '../components/common/Badge';
import { Card } from '../components/common/Card';
import { influencerService } from '../services/influencerService';
import { useToast } from '../contexts/ToastContext';

export const InfluencerDetails = () => {
  const { id } = useParams();
  const { success } = useToast();
  const [creator, setCreator] = useState(null);

  useEffect(() => {
    const fetchCreator = async () => {
      const data = await influencerService.getInfluencerById(id || 'inf_01');
      setCreator(data);
    };
    fetchCreator();
  }, [id]);

  if (!creator) return <div className="p-8 font-mono text-center text-on-surface-variant">Loading neural creator profile...</div>;

  const ageData = creator.demographics?.age && creator.demographics.age.length > 0 
    ? creator.demographics.age 
    : [
        { group: '18-24', pct: 42 },
        { group: '25-34', pct: 38 },
        { group: '35-44', pct: 15 },
        { group: '45+', pct: 5 }
      ];

  const maleGenderPct = creator.demographics?.gender?.male ?? 55;
  const femaleGenderPct = creator.demographics?.gender?.female ?? 45;

  const topLocations = creator.demographics?.topLocations && creator.demographics.topLocations.length > 0
    ? creator.demographics.topLocations
    : ['United States', 'United Kingdom', 'Canada', 'India'];

  return (
    <div className="space-y-8">
      {/* Top Navigation Back Button */}
      <div>
        <Link to="/recommendations" className="inline-flex items-center gap-2 text-xs font-mono text-on-surface-variant hover:text-primary transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Creator Recommendations
        </Link>
      </div>

      {/* Profile Header Banner */}
      <div className="glass-card rounded-3xl p-6 sm:p-8 border border-outline/20 relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <Avatar src={creator.avatar} name={creator.name} size="xl" verified={creator.verified} />
            <div className="space-y-1">
              <div className="flex items-center gap-3">
                <h1 className="text-2xl sm:text-3xl font-bold text-on-surface">{creator.name}</h1>
                <MatchScorePill score={creator.matchScore || 92} size="md" />
              </div>
              <p className="text-sm font-mono text-on-surface-variant">{creator.handle} • {creator.niche}</p>
              <div className="flex items-center gap-4 text-xs font-mono text-on-surface-variant pt-1">
                <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-secondary" /> {creator.location || 'Global'}</span>
                <span className="flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-tertiary" />
                  {typeof creator.authenticityScore === 'number'
                    ? `${creator.authenticityScore.toFixed(1)}%`
                    : (creator.authenticityScore || 'N/A')} Authenticity
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <Link to="/compare" state={{ ids: [creator._id || creator.id] }}>
              <Button variant="secondary" icon={GitCompare}>
                Compare
              </Button>
            </Link>
            <Button variant="primary" icon={Plus} onClick={() => success(`Invited ${creator.name} to campaign!`)}>
              Invite to Campaign
            </Button>
          </div>
        </div>
      </div>

      {/* Core Performance Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="text-center">
          <span className="text-[10px] font-mono uppercase text-on-surface-variant">Total Followers</span>
          <div className="text-2xl font-bold font-mono text-on-surface mt-1">{creator.followers || (creator.subscribers ? creator.subscribers.toLocaleString() : 'N/A')}</div>
        </Card>
        <Card className="text-center">
          <span className="text-[10px] font-mono uppercase text-on-surface-variant">Engagement Rate</span>
          <div className="text-2xl font-bold font-mono text-tertiary mt-1">
            {typeof creator.engagementRate === 'number' ? `${creator.engagementRate.toFixed(2)}%` : (creator.engagementRate || 'N/A')}
          </div>
        </Card>
        <Card className="text-center">
          <span className="text-[10px] font-mono uppercase text-on-surface-variant">Est. CPE</span>
          <div className="text-2xl font-bold font-mono text-secondary mt-1">{creator.estimatedCpe || '$0.12'}</div>
        </Card>
        <Card className="text-center">
          <span className="text-[10px] font-mono uppercase text-on-surface-variant">Authenticity Index</span>
          <div className="text-2xl font-bold font-mono text-primary mt-1">
            {typeof creator.authenticityScore === 'number'
              ? `${creator.authenticityScore.toFixed(1)}%`
              : (creator.authenticityScore || 'N/A')}
          </div>
        </Card>
      </div>

      {/* Demographics & Deliverables Rate Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Audience Age & Gender */}
        <div className="lg:col-span-2 glass-card rounded-2xl p-6 border border-outline/20 space-y-6">
          <h3 className="text-sm font-mono uppercase font-bold text-on-surface tracking-wider">
            Audience Demographics Breakdown
          </h3>

          <div className="space-y-4">
            <span className="text-xs font-mono text-on-surface-variant">Age Distribution</span>
            <div className="space-y-2">
              {ageData.map((item) => (
                <div key={item.group} className="space-y-1">
                  <div className="flex justify-between text-xs font-mono">
                    <span className="text-on-surface-variant">{item.group}</span>
                    <span className="text-primary font-bold">{item.pct}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-surface-container-high overflow-hidden">
                    <div className="h-full bg-primary-gradient rounded-full" style={{ width: `${item.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-outline/10 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <span className="text-xs font-mono text-on-surface-variant">Gender Split</span>
              <div className="flex items-center gap-4 mt-2 font-mono text-xs">
                <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-primary" /> Male ({maleGenderPct}%)</div>
                <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-secondary" /> Female ({femaleGenderPct}%)</div>
              </div>
            </div>

            <div>
              <span className="text-xs font-mono text-on-surface-variant">Top Audience Locations</span>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {topLocations.map((loc) => (
                  <Badge key={loc} variant="neutral" size="sm">
                    {loc}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Deliverables Rate Card */}
        <div className="glass-card rounded-2xl p-6 border border-outline/20 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-mono uppercase font-bold text-on-surface tracking-wider mb-4">
              Estimated Rate Card
            </h3>
            <div className="space-y-4 font-mono text-xs">
              <div className="flex justify-between p-3 rounded-xl bg-surface-container-high/60 border border-outline/10">
                <span className="text-on-surface-variant">Sponsored Post</span>
                <span className="font-bold text-primary">{creator.rates?.post || '$2,000'}</span>
              </div>
              <div className="flex justify-between p-3 rounded-xl bg-surface-container-high/60 border border-outline/10">
                <span className="text-on-surface-variant">Reel / Video</span>
                <span className="font-bold text-secondary">{creator.rates?.reel || '$3,500'}</span>
              </div>
              <div className="flex justify-between p-3 rounded-xl bg-surface-container-high/60 border border-outline/10">
                <span className="text-on-surface-variant">Story Mention</span>
                <span className="font-bold text-tertiary">{creator.rates?.story || '$800'}</span>
              </div>
            </div>
          </div>

          <div className="mt-6 p-4 rounded-xl bg-surface-container-high/40 border border-outline/10 text-xs text-on-surface-variant">
            💡 Rates are estimated by Lumina Neural Engine based on historical platform CPM and engagement velocity.
          </div>
        </div>
      </div>

      {/* Top Performing Content Gallery */}
      {creator.topPosts && creator.topPosts.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-base font-bold text-on-surface">Top Performing Content Posts</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {creator.topPosts.map((post) => (
              <div key={post.id} className="glass-card rounded-2xl overflow-hidden border border-outline/20">
                <img src={post.image} alt="Post content" className="w-full h-48 object-cover" />
                <div className="p-4 flex items-center justify-between font-mono text-xs">
                  <div className="flex items-center gap-1.5 text-on-surface">
                    <Heart className="w-4 h-4 text-error fill-error" /> {post.likes}
                  </div>
                  <div className="flex items-center gap-1.5 text-on-surface">
                    <MessageCircle className="w-4 h-4 text-secondary" /> {post.comments}
                  </div>
                  <div className="text-tertiary font-bold">
                    {post.engagement}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

