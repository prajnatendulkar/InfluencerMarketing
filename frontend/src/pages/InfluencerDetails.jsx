import React, { useEffect, useState } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import {
  Sparkles,
  MapPin,
  ShieldCheck,
  Plus,
  GitCompare,
  ArrowLeft,
  RefreshCw,
} from 'lucide-react';
import { Button } from '../components/common/Button';
import { MatchScorePill } from '../components/common/MatchScorePill';
import { Avatar } from '../components/common/Avatar';
import { Badge } from '../components/common/Badge';
import { Card } from '../components/common/Card';
import { influencerService } from '../services/influencerService';
import { youtubeService } from '../services/youtubeService';
import { useToast } from '../contexts/ToastContext';

const SENTIMENT_UNAVAILABLE = {
  commentsDisabled: true,
  error: 'Sentiment unavailable: No YouTube comments available for analysis.',
};

const SingleCreatorDetailSection = ({ creator, success }) => {
  const [sentimentData, setSentimentData] = useState(null);
  const [isAnalyzingSentiment, setIsAnalyzingSentiment] = useState(false);

  useEffect(() => {
    if (!creator) return;

    // Use existing sentiment on the creator object first
    if (creator.sentiment) {
      setSentimentData({
        sentiment: creator.sentiment,
        sentimentConfidence: creator.sentimentConfidence,
        positivePercentage: creator.positivePercentage,
        neutralPercentage: creator.neutralPercentage,
        negativePercentage: creator.negativePercentage,
        authenticityScore: creator.authenticityScore,
      });
      return;
    }

    const channelId = creator.channelId || creator.platformId || creator.id || creator._id;
    if (
      !channelId ||
      typeof channelId !== 'string' ||
      channelId.startsWith('inf_') ||
      channelId.startsWith('ai_')
    ) {
      setSentimentData(SENTIMENT_UNAVAILABLE);
      return;
    }

    let cancelled = false;

    const runSentiment = async () => {
      setIsAnalyzingSentiment(true);
      try {
        const res = await youtubeService.getBatchSentiment([channelId]);
        if (cancelled) return;
        const sent = res?.[channelId];
        if (sent && !sent.commentsDisabled && sent.sentiment) {
          setSentimentData({
            sentiment: sent.sentiment,
            sentimentConfidence: sent.confidence ?? sent.sentimentConfidence,
            positivePercentage: sent.positive_percentage ?? sent.positivePercentage,
            neutralPercentage: sent.neutral_percentage ?? sent.neutralPercentage,
            negativePercentage: sent.negative_percentage ?? sent.negativePercentage,
            authenticityScore:
              sent.authenticity_score ?? sent.authenticityScore ?? creator.authenticityScore,
          });
        } else {
          setSentimentData(SENTIMENT_UNAVAILABLE);
        }
      } catch (err) {
        if (!cancelled) setSentimentData(SENTIMENT_UNAVAILABLE);
      } finally {
        if (!cancelled) setIsAnalyzingSentiment(false);
      }
    };

    runSentiment();
    return () => {
      cancelled = true;
    };
  }, [creator]);

  const ageData =
    creator.demographics?.age && creator.demographics.age.length > 0
      ? creator.demographics.age
      : [
        { group: '18-24', pct: 42 },
        { group: '25-34', pct: 38 },
        { group: '35-44', pct: 15 },
        { group: '45+', pct: 5 },
      ];

  const maleGenderPct = creator.demographics?.gender?.male ?? 55;
  const femaleGenderPct = creator.demographics?.gender?.female ?? 45;

  const topLocations =
    creator.demographics?.topLocations && creator.demographics.topLocations.length > 0
      ? creator.demographics.topLocations
      : ['United States', 'United Kingdom', 'Canada', 'India'];

  const authenticity = sentimentData?.authenticityScore ?? creator.authenticityScore;
  const authenticityText =
    typeof authenticity === 'number' ? `${authenticity.toFixed(1)}%` : authenticity || 'N/A';

  const pct = (v) => (typeof v === 'number' ? `${v.toFixed(1)}%` : 'N/A');

  return (
    <div className="space-y-6 pb-8 border-b border-outline/20 last:border-b-0">
      {/* Profile Header Banner */}
      <div className="glass-card rounded-3xl p-6 sm:p-8 border border-outline/20 relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <Avatar
              src={creator.avatar || creator.thumbnail}
              name={creator.name || creator.channelName}
              size="xl"
              verified={creator.verified}
            />
            <div className="space-y-1">
              <div className="flex items-center gap-3">
                <h1 className="text-2xl sm:text-3xl font-bold text-on-surface">
                  {creator.name || creator.channelName}
                </h1>
                <MatchScorePill score={creator.matchScore || 92} size="md" />
              </div>
              <p className="text-sm font-mono text-on-surface-variant">
                {creator.handle || `@${creator.channelId}`} • {creator.niche || 'YouTube Creator'}
              </p>
              <div className="flex items-center gap-4 text-xs font-mono text-on-surface-variant pt-1">
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-secondary" />{' '}
                  {creator.location || creator.country || 'Global'}
                </span>
                <span className="flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-tertiary" />
                  {authenticityText} Authenticity
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <Link
              to="/compare"
              state={{
                ids: [creator._id || creator.id || creator.channelId],
                comparedCreators: [creator],
              }}
            >
              <Button variant="secondary" icon={GitCompare}>
                Compare
              </Button>
            </Link>
            <Button
              variant="primary"
              icon={Plus}
              onClick={() => success(`Invited ${creator.name || creator.channelName} to campaign!`)}
            >
              Invite to Campaign
            </Button>
          </div>
        </div>
      </div>

      {/* Comment Sentiment Analysis Section */}
      <div className="glass-card rounded-3xl p-6 border border-outline/20 space-y-4 font-mono">
        <div className="flex items-center justify-between border-b border-outline/10 pb-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            <h3 className="text-sm uppercase font-bold text-on-surface tracking-wider">
              Comment Sentiment Analysis
            </h3>
          </div>

          {isAnalyzingSentiment ? (
            <div className="flex items-center gap-2 text-amber-400 text-xs font-semibold animate-pulse">
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Analyzing YouTube comments...</span>
            </div>
          ) : sentimentData?.sentiment ? (
            <div className="flex items-center gap-2 font-bold text-sm sm:text-base">
              <span className="text-on-surface-variant text-xs font-mono">Overall Sentiment:</span>
              <span
                className={
                  sentimentData.sentiment === 'POSITIVE'
                    ? 'text-emerald-400'
                    : sentimentData.sentiment === 'NEUTRAL'
                      ? 'text-amber-400'
                      : 'text-rose-400'
                }
              >
                {sentimentData.sentiment}
              </span>
              <span className="text-on-surface-variant text-xs ml-1 font-mono">
                {typeof sentimentData.sentimentConfidence === 'number'
                  ? `(Confidence: ${Math.round(sentimentData.sentimentConfidence * 100)}%)`
                  : ''}
              </span>
            </div>
          ) : (
            <span className="text-xs font-semibold text-amber-400 font-mono">Unavailable</span>
          )}
        </div>

        {isAnalyzingSentiment ? (
          <div className="py-6 text-center text-xs text-on-surface-variant animate-pulse">
            Fetching recent YouTube video comments & running DistilBERT sentiment neural inference...
          </div>
        ) : sentimentData?.sentiment ? (
          <div className="grid grid-cols-3 gap-4 text-center pt-2">
            <div className="p-4 rounded-2xl bg-surface-container-high/40 border border-outline/10">
              <span className="text-[10px] sm:text-xs text-on-surface-variant uppercase block font-semibold mb-1">
                Positive
              </span>
              <span className="font-bold text-emerald-400 text-lg sm:text-2xl">
                {pct(sentimentData.positivePercentage)}
              </span>
            </div>
            <div className="p-4 rounded-2xl bg-surface-container-high/40 border border-outline/10">
              <span className="text-[10px] sm:text-xs text-on-surface-variant uppercase block font-semibold mb-1">
                Neutral
              </span>
              <span className="font-bold text-amber-400 text-lg sm:text-2xl">
                {pct(sentimentData.neutralPercentage)}
              </span>
            </div>
            <div className="p-4 rounded-2xl bg-surface-container-high/40 border border-outline/10">
              <span className="text-[10px] sm:text-xs text-on-surface-variant uppercase block font-semibold mb-1">
                Negative
              </span>
              <span className="font-bold text-rose-400 text-lg sm:text-2xl">
                {pct(sentimentData.negativePercentage)}
              </span>
            </div>
          </div>
        ) : (
          <div className="p-4 rounded-2xl bg-surface-container-high/40 border border-outline/10 text-xs text-amber-400/90 font-mono">
            {sentimentData?.error || SENTIMENT_UNAVAILABLE.error}
          </div>
        )}
      </div>

      {/* Core Performance Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="text-center">
          <span className="text-[10px] font-mono uppercase text-on-surface-variant">Total Followers</span>
          <div className="text-2xl font-bold font-mono text-on-surface mt-1">
            {creator.followers ||
              (creator.subscribers ? creator.subscribers.toLocaleString() : 'N/A')}
          </div>
        </Card>
        <Card className="text-center">
          <span className="text-[10px] font-mono uppercase text-on-surface-variant">Engagement Rate</span>
          <div className="text-2xl font-bold font-mono text-tertiary mt-1">
            {typeof creator.engagementRate === 'number'
              ? `${creator.engagementRate.toFixed(2)}%`
              : creator.engagementRate || 'N/A'}
          </div>
        </Card>
        <Card className="text-center">
          <span className="text-[10px] font-mono uppercase text-on-surface-variant">Est. CPE</span>
          <div className="text-2xl font-bold font-mono text-secondary mt-1">
            {creator.estimatedCpe || '$0.12'}
          </div>
        </Card>
        <Card className="text-center">
          <span className="text-[10px] font-mono uppercase text-on-surface-variant">Authenticity Index</span>
          <div className="text-2xl font-bold font-mono text-primary mt-1">{authenticityText}</div>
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
                    <div
                      className="h-full bg-primary-gradient rounded-full"
                      style={{ width: `${item.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-outline/10 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <span className="text-xs font-mono text-on-surface-variant">Gender Split</span>
              <div className="flex items-center gap-4 mt-2 font-mono text-xs">
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-primary" /> Male ({maleGenderPct}%)
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-secondary" /> Female ({femaleGenderPct}%)
                </div>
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
            💡 Rates are estimated by Lumina Neural Engine based on historical platform CPM and
            engagement velocity.
          </div>
        </div>
      </div>
    </div>
  );
};

export const InfluencerDetails = () => {
  const { id } = useParams();
  const location = useLocation();
  const { success } = useToast();
  const [creatorsList, setCreatorsList] = useState([]);
  const [loading, setLoading] = useState(true);

  const fromCompare = location.state?.fromCompare;
  const comparedCreatorsState = location.state?.comparedCreators;
  const activeCampaignState = location.state?.activeCampaign;

  useEffect(() => {
    const fetchCreatorsData = async () => {
      setLoading(true);

      if (Array.isArray(location.state?.creators) && location.state.creators.length > 0) {
        setCreatorsList(location.state.creators);
        setLoading(false);
        return;
      }

      if (location.state?.creator) {
        setCreatorsList([location.state.creator]);
        setLoading(false);
        return;
      }

      if (id) {
        try {
          let data = await influencerService.getInfluencerById(id);
          if (!data) {
            data = await youtubeService.getChannelDetails(id);
          }
          setCreatorsList(data ? [data] : []);
        } catch (err) {
          setCreatorsList([]);
        }
      }
      setLoading(false);
    };

    fetchCreatorsData();
  }, [id, location.state]);

  if (loading) {
    return (
      <div className="p-8 font-mono text-center text-on-surface-variant">
        Loading detailed creator information...
      </div>
    );
  }

  if (creatorsList.length === 0) {
    return (
      <div className="space-y-6">
        <Link
          to="/recommendations"
          className="inline-flex items-center gap-2 text-xs font-mono text-on-surface-variant hover:text-primary transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Creator Recommendations
        </Link>
        <div className="p-8 font-mono text-center text-on-surface-variant bg-surface-container/40 rounded-3xl border border-outline/20">
          Creator profile information is currently unavailable.
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Top Navigation */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        {fromCompare ? (
          <Link
            to="/compare"
            state={{
              comparedCreators: comparedCreatorsState,
              campaignId: activeCampaignState?._id,
            }}
            className="inline-flex items-center gap-2 text-xs font-mono text-on-surface-variant hover:text-primary transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Creator Comparison
          </Link>
        ) : (
          <Link
            to="/recommendations"
            className="inline-flex items-center gap-2 text-xs font-mono text-on-surface-variant hover:text-primary transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Creator Recommendations
          </Link>
        )}

        {creatorsList.length > 1 && (
          <span className="text-xs font-mono font-bold text-primary">
            INFLUENCER DETAILED INFORMATION ({creatorsList.length} Selected)
          </span>
        )}

        {creatorsList.length < 4 && (
          <Link
            to="/compare?add=true"
            state={{
              comparedCreators: creatorsList,
              campaignId: activeCampaignState?._id,
            }}
            className="inline-flex items-center"
          >
            <Button variant="primary" icon={Plus}>
              Add More Influencers
            </Button>
          </Link>
        )}
      </div>

      {/* Profile Section for each selected creator */}
      <div className="space-y-12">
        {creatorsList.map((creator, idx) => (
          <div
            key={creator._id || creator.id || creator.channelId || idx}
            className="space-y-4"
          >
            {creatorsList.length > 1 && (
              <div className="flex items-center gap-3 font-mono text-xs text-secondary font-bold">
                <span className="px-2.5 py-1 rounded-full bg-secondary/10 border border-secondary/20 uppercase">
                  Creator {idx + 1} of {creatorsList.length}
                </span>
                <span className="text-on-surface text-base">
                  {creator.name || creator.channelName}
                </span>
              </div>
            )}
            <SingleCreatorDetailSection creator={creator} success={success} />
          </div>
        ))}
      </div>
    </div>
  );
};