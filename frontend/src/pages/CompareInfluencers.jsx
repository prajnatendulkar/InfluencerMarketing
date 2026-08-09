import React, { useState, useEffect } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { GitCompare, Sparkles, Plus, UserMinus, RotateCcw, ArrowLeft, Check, Search, Rocket } from 'lucide-react';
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
  const navigate = useNavigate();
  const { success, error: toastError } = useToast();

  const [comparedCreators, setComparedCreators] = useState([]);
  const [removedCreators, setRemovedCreators] = useState([]);
  const [allAvailableCreators, setAllAvailableCreators] = useState([]);
  const [loading, setLoading] = useState(true);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [modalSearch, setModalSearch] = useState('');

  // Fetch compared creators from MongoDB on mount (Requirement 3)
  useEffect(() => {
    const fetchComparedData = async () => {
      setLoading(true);
      try {
        const dbCompared = await influencerService.getCompared();
        setComparedCreators(dbCompared || []);

        const all = await influencerService.getInfluencers();
        setAllAvailableCreators(all || []);
      } catch (err) {
        console.warn('Error fetching compared creators from MongoDB:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchComparedData();
  }, []);

  // Action 1: Remove Creator from comparison matrix (Requirement 4)
  const removeCreator = async (creator) => {
    const id = creator._id || creator.id;
    try {
      if (id) {
        await influencerService.removeFromCompare(id);
      }
      setComparedCreators((prev) => prev.filter((c) => (c._id || c.id) !== id));
      setRemovedCreators((prev) => [...prev, creator]);
      success(`Removed ${creator.name || creator.channelName} from active comparison matrix.`);
    } catch (err) {
      toastError('Could not remove creator');
    }
  };

  // Action 2: Add Back Creator to comparison matrix
  const addBackCreator = async (creator) => {
    const id = creator._id || creator.id;
    try {
      if (id) {
        await influencerService.addBackToCompare(id);
      }
      setRemovedCreators((prev) => prev.filter((c) => (c._id || c.id) !== id));
      setComparedCreators((prev) => [...prev, creator]);
      success(`Added ${creator.name || creator.channelName} back to comparison matrix!`);
    } catch (err) {
      toastError('Could not restore creator');
    }
  };

  // Action 3: Add Creator from Modal (Requirement 11)
  const toggleAddCreatorModalSelection = async (creator) => {
    const id = creator._id || creator.id;
    const isCurrentlyInCompared = comparedCreators.some((c) => (c._id || c.id) === id);

    if (isCurrentlyInCompared) {
      await removeCreator(creator);
    } else {
      try {
        const savedDoc = await influencerService.addToCompare(creator);
        setComparedCreators((prev) => [...prev, savedDoc || creator]);
        setRemovedCreators((prev) => prev.filter((c) => (c._id || c.id) !== id));
        success(`Added ${creator.name || creator.channelName} to comparison set.`);
      } catch (err) {
        toastError('Failed to add creator to compare');
      }
    }
  };

  const handleProceedToCampaign = () => {
    const selectedIds = comparedCreators.map((c) => c._id || c.id);
    if (selectedIds.length === 0) {
      toastError('Please keep at least 1 creator in comparison to create a campaign');
      return;
    }
    navigate('/create-campaign', { state: { selectedCreatorIds: selectedIds, comparedCreators } });
  };

  // Radar chart metrics mapping
  const radarMetrics = [
    { metric: 'AI Match', ...Object.fromEntries(comparedCreators.map((c) => [c.name || c.channelName, c.matchScore || 85])) },
    { metric: 'Subscribers (Scale)', ...Object.fromEntries(comparedCreators.map((c) => [c.name || c.channelName, Math.min(100, ((c.subscribers || c.followersCount || 0) / 2500000) * 100)])) },
    { metric: 'Engagement Rate', ...Object.fromEntries(comparedCreators.map((c) => [c.name || c.channelName, Math.min(100, (parseFloat(c.engagementRate) || 0) * 15)])) },
    { metric: 'Authenticity Index', ...Object.fromEntries(comparedCreators.map((c) => [c.name || c.channelName, parseFloat(c.authenticityScore) || 95])) },
  ];

  const formatNumber = (num) => {
    if (num === null || num === undefined) return 'N/A';
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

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

        <div className="flex gap-3">
          <Button variant="outline" icon={Plus} onClick={() => setIsAddModalOpen(true)}>
            Add Creator to Compare
          </Button>

          <Button variant="primary" icon={Rocket} onClick={handleProceedToCampaign} className="shadow-glow-primary">
            Proceed to Campaign
          </Button>
        </div>
      </div>

      {loading && (
        <div className="h-64 rounded-3xl bg-surface-container/40 border border-outline/10 animate-pulse flex items-center justify-center font-mono text-xs text-on-surface-variant">
          Loading comparison datasets from MongoDB...
        </div>
      )}

      {!loading && comparedCreators.length === 0 && (
        <div className="text-center py-16 bg-surface-container/40 border border-outline/20 rounded-3xl p-8 backdrop-blur-md max-w-xl mx-auto space-y-4">
          <GitCompare className="w-12 h-12 text-primary mx-auto opacity-80" />
          <h3 className="text-xl font-bold text-on-surface">No Active Compared Creators</h3>
          <p className="text-xs font-mono text-on-surface-variant">
            Select creators from Discover Creators to populate your side-by-side comparison matrix.
          </p>
          <Button variant="primary" onClick={() => navigate('/recommendations')} className="mt-2">
            Browse Creators
          </Button>
        </div>
      )}

      {!loading && comparedCreators.length > 0 && (
        <>
          {/* Active Comparison Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {comparedCreators.map((creator) => (
              <div
                key={creator._id || creator.id || creator.channelId}
                className="group relative rounded-3xl bg-surface-container/70 border border-outline/20 transition-all duration-300 p-6 flex flex-col justify-between shadow-glass backdrop-blur-xl hover:border-primary/40"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="flex items-center gap-3">
                      <Avatar src={creator.avatar || creator.thumbnail} name={creator.name || creator.channelName} size="lg" verified />
                      <div>
                        <h3 className="font-bold text-base text-on-surface group-hover:text-primary transition-colors line-clamp-1">
                          {creator.name || creator.channelName}
                        </h3>
                        <p className="text-xs font-mono text-on-surface-variant">{creator.handle}</p>
                      </div>
                    </div>
                    <MatchScorePill score={creator.matchScore || 90} />
                  </div>

                  <div className="flex flex-wrap gap-2 mb-4">
                    <Badge variant="primary" className="text-xs font-mono">
                      {creator.platform || 'YouTube'}
                    </Badge>
                    <Badge variant="outline" className="text-xs font-mono text-secondary">
                      {creator.productDomain || 'General'}
                    </Badge>
                    <Badge variant="surface" className="text-xs font-mono">
                      {creator.niche || 'General'}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-2 gap-3 p-3 rounded-2xl bg-surface-container-high/40 border border-outline/10 text-xs font-mono mb-4">
                    <div>
                      <p className="text-on-surface-variant text-[10px] uppercase">Subscribers</p>
                      <p className="font-bold text-on-surface text-sm">{formatNumber(creator.subscribers || creator.followersCount)}</p>
                    </div>

                    <div>
                      <p className="text-on-surface-variant text-[10px] uppercase">Engagement</p>
                      <p className="font-bold text-primary text-sm">{creator.engagementRate || '0%'}</p>
                    </div>

                    <div>
                      <p className="text-on-surface-variant text-[10px] uppercase">Avg Views</p>
                      <p className="font-bold text-on-surface text-sm">{formatNumber(creator.averageViews)}</p>
                    </div>

                    <div>
                      <p className="text-on-surface-variant text-[10px] uppercase">Avg Likes</p>
                      <p className="font-bold text-on-surface text-sm">{formatNumber(creator.averageLikes)}</p>
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-outline/10 flex items-center justify-between">
                  <span className="text-[10px] font-mono text-on-surface-variant uppercase">Stored in DB</span>
                  <Button variant="ghost" size="sm" onClick={() => removeCreator(creator)} className="text-red-400 hover:text-red-300">
                    <UserMinus className="w-4 h-4 mr-1" />
                    Remove
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {/* Radar Metrics Overview */}
          {comparedCreators.length >= 2 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <RadarChartCard data={radarMetrics} title="Comparative Performance Footprint" />

              <div className="bg-surface-container/70 border border-outline/20 rounded-3xl p-6 shadow-glass backdrop-blur-xl flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-base text-on-surface mb-2">Comparison Overview</h3>
                  <p className="text-xs font-mono text-on-surface-variant leading-relaxed mb-4">
                    Comparing {comparedCreators.length} verified creators. Proceeding to campaign creation will preserve selected creators and automatically clean up temporary unselected creators upon launch.
                  </p>

                  <div className="space-y-2 font-mono text-xs">
                    {comparedCreators.map((c) => (
                      <div key={c._id || c.id} className="flex justify-between p-2 rounded-xl bg-surface-container-high/40 border border-outline/10">
                        <span>{c.name || c.channelName}</span>
                        <span className="text-primary font-bold">{c.engagementRate} Eng.</span>
                      </div>
                    ))}
                  </div>
                </div>

                <Button variant="primary" icon={Rocket} onClick={handleProceedToCampaign} className="w-full mt-6 shadow-glow-primary">
                  Proceed to Campaign Creation
                </Button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Removed Creators Section */}
      {removedCreators.length > 0 && (
        <div className="pt-6 border-t border-outline/20 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-mono uppercase tracking-wider text-on-surface-variant font-semibold">
              Removed Creators ({removedCreators.length})
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {removedCreators.map((c) => (
              <div key={c._id || c.id} className="flex items-center justify-between p-3 rounded-2xl bg-surface-container/40 border border-outline/10 text-xs font-mono">
                <div className="flex items-center gap-3">
                  <Avatar src={c.avatar} name={c.name} size="sm" />
                  <div>
                    <p className="font-bold text-on-surface">{c.name}</p>
                    <p className="text-[10px] text-on-surface-variant">{c.handle}</p>
                  </div>
                </div>

                <Button variant="ghost" size="sm" onClick={() => addBackCreator(c)} className="text-primary">
                  <RotateCcw className="w-3.5 h-3.5 mr-1" />
                  Add Back
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add Creator Modal */}
      <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title="Add Creator to Compare" maxWidth="max-w-2xl">
        <div className="space-y-4">
          <Input icon={Search} placeholder="Search creators by name, handle, or niche..." value={modalSearch} onChange={(e) => setModalSearch(e.target.value)} />

          <div className="max-h-80 overflow-y-auto space-y-2 pr-1">
            {allAvailableCreators.map((creator) => {
              const isSelected = comparedCreators.some((c) => (c._id || c.id) === (creator._id || creator.id));

              return (
                <div
                  key={creator._id || creator.id}
                  onClick={() => toggleAddCreatorModalSelection(creator)}
                  className={`flex items-center justify-between p-3 rounded-2xl border transition-all cursor-pointer ${
                    isSelected ? 'bg-primary/15 border-primary text-on-surface' : 'bg-surface-container-high/40 border-outline/10 hover:border-outline/30 text-on-surface-variant'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Avatar src={creator.avatar || creator.thumbnail} name={creator.name || creator.channelName} size="sm" />
                    <div>
                      <h4 className="font-bold text-xs text-on-surface">{creator.name || creator.channelName}</h4>
                      <p className="text-[10px] font-mono text-on-surface-variant">{creator.handle || creator.username}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <MatchScorePill score={creator.matchScore || 90} size="sm" />
                    <div className={`w-6 h-6 rounded-md flex items-center justify-center border text-xs ${isSelected ? 'bg-primary text-primary-on border-primary' : 'border-outline/30 text-transparent'}`}>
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
