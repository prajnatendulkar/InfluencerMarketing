import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { GitCompare, Sparkles, Plus, Trash2, ArrowLeft } from 'lucide-react';
import { Button } from '../components/common/Button';
import { RadarChartCard } from '../components/charts/RadarChartCard';
import { MatchScorePill } from '../components/common/MatchScorePill';
import { Avatar } from '../components/common/Avatar';
import { influencerService } from '../services/influencerService';
import { useToast } from '../contexts/ToastContext';

export const CompareInfluencers = () => {
  const location = useLocation();
  const { success } = useToast();
  const [selectedIds, setSelectedIds] = useState(location.state?.ids || ['inf_01', 'inf_02', 'inf_03']);
  const [creators, setCreators] = useState([]);

  useEffect(() => {
    const loadCreators = async () => {
      const data = await influencerService.compareInfluencers(selectedIds);
      setCreators(data);
    };
    loadCreators();
  }, [selectedIds]);

  const removeCreator = (id) => {
    if (selectedIds.length <= 1) return;
    setSelectedIds((prev) => prev.filter((i) => i !== id));
  };

  // Radar chart data mapping
  const radarMetrics = [
    { metric: 'AI Match', ...Object.fromEntries(creators.map((c) => [c.name, c.matchScore])) },
    { metric: 'Followers (Scale)', ...Object.fromEntries(creators.map((c) => [c.name, Math.min(100, (c.followersCount / 2500000) * 100)])) },
    { metric: 'Engagement Rate', ...Object.fromEntries(creators.map((c) => [c.name, parseFloat(c.engagementRate) * 15])) },
    { metric: 'Authenticity Index', ...Object.fromEntries(creators.map((c) => [c.name, parseFloat(c.authenticityScore)])) },
  ];

  return (
    <div className="space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <Link to="/recommendations" className="inline-flex items-center gap-2 text-xs font-mono text-on-surface-variant hover:text-primary transition-colors mb-2">
            <ArrowLeft className="w-4 h-4" /> Back to Creator Recommendations
          </Link>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-secondary uppercase font-semibold">Side-by-Side Analysis</span>
            <GitCompare className="w-4 h-4 text-primary" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-on-surface mt-1">
            Compare Influencers
          </h1>
        </div>

        <Link to="/recommendations">
          <Button variant="outline" icon={Plus}>
            Add Creator to Compare
          </Button>
        </Link>
      </div>

      {/* Radar Chart Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <RadarChartCard
            title="Multi-Dimensional Competitor Radar Matrix"
            data={radarMetrics}
            influencers={creators}
          />
        </div>

        {/* Selected Creators Summary Sidebar */}
        <div className="glass-card rounded-2xl p-5 border border-outline/20 space-y-4">
          <h3 className="text-xs font-mono uppercase font-bold text-on-surface">Comparing ({creators.length}) Creators</h3>
          <div className="space-y-3">
            {creators.map((c) => (
              <div key={c.id} className="flex items-center justify-between p-3 rounded-xl bg-surface-container-high/60 border border-outline/10">
                <div className="flex items-center gap-3">
                  <Avatar src={c.avatar} name={c.name} size="sm" />
                  <div>
                    <h4 className="font-bold text-xs text-on-surface">{c.name}</h4>
                    <p className="text-[10px] font-mono text-on-surface-variant">{c.handle}</p>
                  </div>
                </div>
                <button
                  onClick={() => removeCreator(c.id)}
                  className="text-on-surface-variant hover:text-error p-1 rounded-md transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Side-by-Side Comparison Table */}
      <div className="glass-card rounded-2xl overflow-hidden border border-outline/20 p-6 space-y-6">
        <h3 className="text-base font-bold text-on-surface">Comprehensive Side-by-Side Metrics Matrix</h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-on-surface border-collapse">
            <thead>
              <tr className="border-b border-outline/20 text-xs font-mono text-on-surface-variant">
                <th className="py-4 px-4 w-48">Metric / Metric Name</th>
                {creators.map((c) => (
                  <th key={c.id} className="py-4 px-4 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <Avatar src={c.avatar} name={c.name} size="md" verified={c.verified} />
                      <span className="font-bold text-on-surface">{c.name}</span>
                      <span className="text-[10px] text-on-surface-variant font-mono">{c.handle}</span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-outline/10 font-mono text-xs">
              <tr>
                <td className="py-3.5 px-4 font-semibold text-on-surface-variant">AI Match Score</td>
                {creators.map((c) => (
                  <td key={c.id} className="py-3.5 px-4 text-center">
                    <MatchScorePill score={c.matchScore} size="sm" />
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-semibold text-on-surface-variant">Platform</td>
                {creators.map((c) => (
                  <td key={c.id} className="py-3.5 px-4 text-center font-bold text-secondary">
                    {c.platform}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-semibold text-on-surface-variant">Follower Count</td>
                {creators.map((c) => (
                  <td key={c.id} className="py-3.5 px-4 text-center font-bold text-on-surface">
                    {c.followers}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-semibold text-on-surface-variant">Engagement Rate</td>
                {creators.map((c) => (
                  <td key={c.id} className="py-3.5 px-4 text-center font-bold text-tertiary">
                    {c.engagementRate}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-semibold text-on-surface-variant">Audience Authenticity</td>
                {creators.map((c) => (
                  <td key={c.id} className="py-3.5 px-4 text-center font-bold text-primary">
                    {c.authenticityScore}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-semibold text-on-surface-variant">Est. Post Fee</td>
                {creators.map((c) => (
                  <td key={c.id} className="py-3.5 px-4 text-center font-bold text-on-surface">
                    {c.rates?.post}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-semibold text-on-surface-variant">Est. CPE</td>
                {creators.map((c) => (
                  <td key={c.id} className="py-3.5 px-4 text-center font-bold text-secondary">
                    {c.estimatedCpe}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-semibold text-on-surface-variant">Actions</td>
                {creators.map((c) => (
                  <td key={c.id} className="py-3.5 px-4 text-center">
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => success(`Added ${c.name} to campaign draft!`)}
                    >
                      Select Creator
                    </Button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
