import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { GitCompare, Sparkles, Plus, UserMinus, RotateCcw, ArrowLeft, Check, Search } from 'lucide-react';
import { Button } from '../components/common/Button';
import { RadarChartCard } from '../components/charts/RadarChartCard';
import { MatchScorePill } from '../components/common/MatchScorePill';
import { Avatar } from '../components/common/Avatar';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';
import { Input } from '../components/common/Input';
import { influencerService } from '../services/influencerService';
import { useToast } from '../contexts/ToastContext';

export const CompareInfluencers = () => {
  const location = useLocation();
  const { success } = useToast();

  const [selectedIds, setSelectedIds] = useState(location.state?.ids || ['inf_01', 'inf_02', 'inf_03']);
  const [removedIds, setRemovedIds] = useState(location.state?.removedIds || []);
  
  const [allAvailableCreators, setAllAvailableCreators] = useState([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [modalSearch, setModalSearch] = useState('');

  // Load all creators to build active comparison and removed creators lists
  useEffect(() => {
    const fetchAllData = async () => {
      const all = await influencerService.getInfluencers();
      setAllAvailableCreators(all);
    };
    fetchAllData();
  }, []);

  const activeCreators = allAvailableCreators.filter((c) => selectedIds.includes(c.id));
  const removedCreators = allAvailableCreators.filter((c) => removedIds.includes(c.id));

  // Action 1: Remove Creator (moves to Removed Creators section)
  const removeCreator = (id) => {
    const creator = allAvailableCreators.find((c) => c.id === id);
    setSelectedIds((prev) => prev.filter((i) => i !== id));
    setRemovedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    if (creator) {
      success(`Removed ${creator.name} from active comparison.`);
    }
  };

  // Action 2: Add Back Creator (moves from Removed Creators back to active comparison)
  const addBackCreator = (id) => {
    const creator = allAvailableCreators.find((c) => c.id === id);
    setRemovedIds((prev) => prev.filter((i) => i !== id));
    setSelectedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    if (creator) {
      success(`Added ${creator.name} back to comparison matrix!`);
    }
  };

  // Action 3: Add Creator from Modal (Appends creator without resetting list)
  const toggleAddCreatorModalSelection = (id) => {
    if (selectedIds.includes(id)) {
      // Don't deselect if it's the last selected item or optionally toggle off
      setSelectedIds((prev) => prev.filter((i) => i !== id));
    } else {
      setSelectedIds((prev) => [...prev, id]);
      setRemovedIds((prev) => prev.filter((i) => i !== id));
    }
  };

  // Radar chart data mapping for active creators
  const radarMetrics = [
    { metric: 'AI Match', ...Object.fromEntries(activeCreators.map((c) => [c.name, c.matchScore])) },
    { metric: 'Followers (Scale)', ...Object.fromEntries(activeCreators.map((c) => [c.name, Math.min(100, (c.followersCount / 2500000) * 100)])) },
    { metric: 'Engagement Rate', ...Object.fromEntries(activeCreators.map((c) => [c.name, parseFloat(c.engagementRate) * 15])) },
    { metric: 'Authenticity Index', ...Object.fromEntries(activeCreators.map((c) => [c.name, parseFloat(c.authenticityScore)])) },
  ];

  const filteredModalCreators = allAvailableCreators.filter((c) => {
    if (!modalSearch.trim()) return true;
    const term = modalSearch.toLowerCase();
    return c.name.toLowerCase().includes(term) || c.handle.toLowerCase().includes(term) || c.niche.toLowerCase().includes(term);
  });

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

        <Button variant="outline" icon={Plus} onClick={() => setIsAddModalOpen(true)}>
          Add Creator to Compare
        </Button>
      </div>

      {/* Radar Chart & Active / Removed Sidebars */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          {activeCreators.length > 0 ? (
            <RadarChartCard
              title="Multi-Dimensional Competitor Radar Matrix"
              data={radarMetrics}
              influencers={activeCreators}
            />
          ) : (
            <div className="glass-card rounded-2xl p-12 text-center text-on-surface-variant font-mono border border-outline/20">
              No creators in active comparison. Click "Add Creator to Compare" or "Add Back" below.
            </div>
          )}
        </div>

        {/* Creators Sidebars Column */}
        <div className="space-y-6">
          {/* Active Comparing Creators Panel */}
          <div className="glass-card rounded-2xl p-5 border border-outline/20 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-mono uppercase font-bold text-on-surface">Comparing ({activeCreators.length}) Creators</h3>
              <span className="text-[10px] font-mono text-tertiary">Active Matrix</span>
            </div>

            <div className="space-y-3 max-h-[260px] overflow-y-auto pr-1">
              {activeCreators.length > 0 ? (
                activeCreators.map((c) => (
                  <div key={c.id} className="flex items-center justify-between p-3 rounded-xl bg-surface-container-high/60 border border-outline/10">
                    <div className="flex items-center gap-3">
                      <Avatar src={c.avatar} name={c.name} size="sm" />
                      <div>
                        <h4 className="font-bold text-xs text-on-surface">{c.name}</h4>
                        <p className="text-[10px] font-mono text-on-surface-variant">{c.handle}</p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeCreator(c.id)}
                      className="text-on-surface-variant hover:text-error hover:bg-error/10 text-xs px-2 py-1 flex items-center gap-1"
                    >
                      <UserMinus className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </Button>
                  </div>
                ))
              ) : (
                <p className="text-xs font-mono text-on-surface-variant/60 py-2 text-center">No active creators in matrix.</p>
              )}
            </div>
          </div>

          {/* Removed Creators Section Panel */}
          <div className="glass-card rounded-2xl p-5 border border-outline/20 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-mono uppercase font-bold text-on-surface-variant flex items-center gap-1.5">
                <span>Removed Creators</span>
                <span className="text-[10px] bg-surface-container-high px-2 py-0.5 rounded-full">
                  {removedCreators.length}
                </span>
              </h3>
            </div>

            <div className="space-y-3 max-h-[240px] overflow-y-auto pr-1">
              {removedCreators.length > 0 ? (
                removedCreators.map((c) => (
                  <div key={c.id} className="flex items-center justify-between p-3 rounded-xl bg-surface-container-high/40 border border-outline/10 opacity-90">
                    <div className="flex items-center gap-3">
                      <Avatar src={c.avatar} name={c.name} size="sm" />
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h4 className="font-bold text-xs text-on-surface">{c.name}</h4>
                          <Badge variant="secondary" size="xs">{c.platform}</Badge>
                        </div>
                        <p className="text-[10px] font-mono text-on-surface-variant">{c.handle}</p>
                      </div>
                    </div>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => addBackCreator(c.id)}
                      className="text-xs px-2.5 py-1 flex items-center gap-1"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Add Back</span>
                    </Button>
                  </div>
                ))
              ) : (
                <p className="text-xs font-mono text-on-surface-variant/50 py-3 text-center">
                  No removed creators. Removed creators will appear here with an "Add Back" option.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Side-by-Side Comparison Table */}
      {activeCreators.length > 0 && (
        <div className="glass-card rounded-2xl overflow-hidden border border-outline/20 p-6 space-y-6">
          <h3 className="text-base font-bold text-on-surface">Comprehensive Side-by-Side Metrics Matrix</h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-on-surface border-collapse">
              <thead>
                <tr className="border-b border-outline/20 text-xs font-mono text-on-surface-variant">
                  <th className="py-4 px-4 w-48">Metric / Metric Name</th>
                  {activeCreators.map((c) => (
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
                  {activeCreators.map((c) => (
                    <td key={c.id} className="py-3.5 px-4 text-center">
                      <MatchScorePill score={c.matchScore} size="sm" />
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3.5 px-4 font-semibold text-on-surface-variant">Platform</td>
                  {activeCreators.map((c) => (
                    <td key={c.id} className="py-3.5 px-4 text-center font-bold text-secondary">
                      {c.platform}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3.5 px-4 font-semibold text-on-surface-variant">Follower Count</td>
                  {activeCreators.map((c) => (
                    <td key={c.id} className="py-3.5 px-4 text-center font-bold text-on-surface">
                      {c.followers}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3.5 px-4 font-semibold text-on-surface-variant">Engagement Rate</td>
                  {activeCreators.map((c) => (
                    <td key={c.id} className="py-3.5 px-4 text-center font-bold text-tertiary">
                      {c.engagementRate}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3.5 px-4 font-semibold text-on-surface-variant">Audience Authenticity</td>
                  {activeCreators.map((c) => (
                    <td key={c.id} className="py-3.5 px-4 text-center font-bold text-primary">
                      {c.authenticityScore}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3.5 px-4 font-semibold text-on-surface-variant">Est. Post Fee</td>
                  {activeCreators.map((c) => (
                    <td key={c.id} className="py-3.5 px-4 text-center font-bold text-on-surface">
                      {c.rates?.post}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3.5 px-4 font-semibold text-on-surface-variant">Est. CPE</td>
                  {activeCreators.map((c) => (
                    <td key={c.id} className="py-3.5 px-4 text-center font-bold text-secondary">
                      {c.estimatedCpe}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3.5 px-4 font-semibold text-on-surface-variant">Actions</td>
                  {activeCreators.map((c) => (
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
      )}

      {/* Add Creator to Compare Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add Creator to Compare Matrix"
        footer={
          <Button variant="primary" onClick={() => setIsAddModalOpen(false)}>
            Done
          </Button>
        }
      >
        <div className="space-y-4">
          <p className="text-xs text-on-surface-variant">
            Select additional creators to append to your comparison matrix. Existing comparison list will be preserved.
          </p>
          <Input
            icon={Search}
            placeholder="Search creators by name, handle, or niche..."
            value={modalSearch}
            onChange={(e) => setModalSearch(e.target.value)}
          />

          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {filteredModalCreators.map((creator) => {
              const isSelected = selectedIds.includes(creator.id);
              return (
                <div
                  key={creator.id}
                  onClick={() => toggleAddCreatorModalSelection(creator.id)}
                  className={`flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-primary/15 border-primary text-on-surface'
                      : 'bg-surface-container-high/40 border-outline/10 hover:border-outline/30 text-on-surface-variant'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Avatar src={creator.avatar} name={creator.name} size="sm" />
                    <div>
                      <h4 className="font-bold text-xs text-on-surface">{creator.name}</h4>
                      <p className="text-[10px] font-mono text-on-surface-variant">
                        {creator.handle} • {creator.platform}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <MatchScorePill score={creator.matchScore} size="sm" />
                    <div
                      className={`w-6 h-6 rounded-md flex items-center justify-center border text-xs ${
                        isSelected
                          ? 'bg-primary text-primary-on border-primary'
                          : 'border-outline/30 text-transparent'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Modal>
    </div>
  );
};
