import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Search, Filter, GitCompare, Sparkles, Check, Plus } from 'lucide-react';
import { Input } from '../components/common/Input';
import { Select } from '../components/common/Select';
import { Button } from '../components/common/Button';
import { MatchScorePill } from '../components/common/MatchScorePill';
import { Avatar } from '../components/common/Avatar';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';
import { influencerService } from '../services/influencerService';
import { useToast } from '../contexts/ToastContext';

export const InfluencerRecommendations = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { success } = useToast();
  const [influencers, setInfluencers] = useState([]);
  const [selectedIds, setSelectedIds] = useState(location.state?.ids || []);
  const [search, setSearch] = useState('');
  const [platform, setPlatform] = useState('All');
  const [niche, setNiche] = useState('All');
  const [minMatch, setMinMatch] = useState(80);
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [selectedCreatorForInvite, setSelectedCreatorForInvite] = useState(null);

  useEffect(() => {
    const fetchCreators = async () => {
      const data = await influencerService.getInfluencers({ search, platform });
      setInfluencers(data);
    };
    fetchCreators();
  }, [search, platform]);

  const filtered = influencers.filter((inf) => {
    // 1. Search bar filter (creator name, @handle, niche)
    if (search && search.trim()) {
      const term = search.trim().toLowerCase();
      const matchesName = inf.name ? inf.name.toLowerCase().includes(term) : false;
      const matchesHandle = inf.handle ? inf.handle.toLowerCase().includes(term) : false;
      const matchesNiche = inf.niche ? inf.niche.toLowerCase().includes(term) : false;
      if (!matchesName && !matchesHandle && !matchesNiche) return false;
    }
    // 2. Platform filter
    if (platform && platform !== 'All') {
      const p = platform.toLowerCase();
      const infP = (inf.platform || '').toLowerCase();
      if (infP !== p && !infP.includes(p)) return false;
    }
    // 3. Creator Niche filter
    if (niche !== 'All' && !inf.niche.toLowerCase().includes(niche.toLowerCase())) return false;
    // 4. Min AI Match Score filter
    if (inf.matchScore < minMatch) return false;

    return true;
  });

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : prev.length < 4 ? [...prev, id] : prev
    );
  };

  const handleCompareClick = () => {
    if (selectedIds.length < 2) return;
    navigate('/compare', { state: { ids: selectedIds } });
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-secondary uppercase font-semibold">AI Match Discovery</span>
            <Sparkles className="w-4 h-4 text-primary animate-pulse" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-on-surface mt-1">
            Influencer Recommendations
          </h1>
          <p className="text-xs text-on-surface-variant font-mono mt-0.5">
            50,000+ audited creators ranked by Lumina Neural Engine
          </p>
        </div>

        {selectedIds.length >= 2 && (
          <Button variant="primary" icon={GitCompare} onClick={handleCompareClick}>
            Compare {selectedIds.length} Selected
          </Button>
        )}
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-surface-container/60 border border-outline/20 rounded-2xl p-4 shadow-glass backdrop-blur-md grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        <Input
          icon={Search}
          placeholder="Search by creator name, @handle, niche..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <Select
          label="Platform"
          value={platform}
          onChange={(e) => setPlatform(e.target.value)}
          options={[
            { label: 'All Platforms', value: 'All' },
            { label: 'Instagram', value: 'Instagram' },
            { label: 'YouTube', value: 'YouTube' },
            { label: 'TikTok', value: 'TikTok' },
            { label: 'Twitter / X', value: 'Twitter / X' },
          ]}
        />
        <Select
          label="Creator Niche"
          value={niche}
          onChange={(e) => setNiche(e.target.value)}
          options={[
            { label: 'All Niches', value: 'All' },
            { label: 'Tech & Lifestyle', value: 'Tech & Lifestyle' },
            { label: 'AI & Engineering', value: 'AI & Engineering' },
            { label: 'Design & Creative Tools', value: 'Design & Creative Tools' },
            { label: 'FinTech & Web3', value: 'FinTech & Web3' },
          ]}
        />
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-mono font-medium uppercase tracking-wider text-on-surface-variant flex justify-between">
            <span>Min AI Match Score</span>
            <span className="text-primary font-bold">{minMatch}%</span>
          </label>
          <input
            type="range"
            min="50"
            max="99"
            value={minMatch}
            onChange={(e) => setMinMatch(Number(e.target.value))}
            className="w-full h-2 bg-surface-container-high rounded-lg appearance-none cursor-pointer accent-primary mt-2"
          />
        </div>
      </div>

      {/* Creator Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((creator) => {
          const isSelected = selectedIds.includes(creator.id);
          return (
            <div
              key={creator.id}
              className={`glass-card rounded-2xl p-5 border transition-all duration-300 flex flex-col justify-between relative ${
                isSelected ? 'border-primary shadow-glow-primary bg-primary/5' : 'border-outline/20'
              }`}
            >
              <div>
                {/* Card Top */}
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3">
                    <Avatar src={creator.avatar} name={creator.name} size="lg" verified={creator.verified} />
                    <div>
                      <h3 className="font-bold text-base text-on-surface leading-snug">{creator.name}</h3>
                      <p className="text-xs font-mono text-on-surface-variant">{creator.handle}</p>
                      <Badge variant="secondary" size="sm" className="mt-1">
                        {creator.platform}
                      </Badge>
                    </div>
                  </div>
                  <MatchScorePill score={creator.matchScore} size="sm" />
                </div>

                {/* Metrics Breakdown */}
                <div className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-surface-container-high/60 border border-outline/10 text-center font-mono text-xs my-4">
                  <div>
                    <span className="text-[10px] text-on-surface-variant uppercase block">Followers</span>
                    <span className="font-bold text-on-surface">{creator.followers}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-on-surface-variant uppercase block">Engagement</span>
                    <span className="font-bold text-tertiary">{creator.engagementRate}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-on-surface-variant uppercase block">Authenticity</span>
                    <span className="font-bold text-secondary">{creator.authenticityScore}</span>
                  </div>
                </div>

                {/* Location & Niche */}
                <div className="space-y-1 text-xs text-on-surface-variant font-mono mb-4">
                  <p>📍 Location: <span className="text-on-surface">{creator.location}</span></p>
                  <p>🏷️ Niche: <span className="text-on-surface">{creator.niche}</span></p>
                  <p>💵 Est. Post Rate: <span className="text-primary font-semibold">{creator.rates?.post || '$2,000'}</span></p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 pt-4 border-t border-outline/10">
                <Button
                  variant={isSelected ? 'primary' : 'outline'}
                  size="sm"
                  className="flex-1"
                  onClick={() => toggleSelect(creator.id)}
                >
                  {isSelected ? <Check className="w-4 h-4 mr-1" /> : <GitCompare className="w-4 h-4 mr-1" />}
                  {isSelected ? 'Selected' : 'Compare'}
                </Button>

                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setSelectedCreatorForInvite(creator);
                    setInviteModalOpen(true);
                  }}
                >
                  <Plus className="w-4 h-4 mr-1" /> Invite
                </Button>

                <Link to={`/influencers/${creator.id}`}>
                  <Button variant="ghost" size="sm">
                    Profile
                  </Button>
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      {/* Invite Modal */}
      <Modal
        isOpen={inviteModalOpen}
        onClose={() => setInviteModalOpen(false)}
        title={`Invite ${selectedCreatorForInvite?.name || 'Creator'} to Campaign`}
        footer={
          <>
            <Button variant="ghost" onClick={() => setInviteModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                success(`Campaign invite sent to ${selectedCreatorForInvite?.name}!`);
                setInviteModalOpen(false);
              }}
            >
              Send Campaign Invitation
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <p className="text-xs text-on-surface-variant">
            Select an active campaign to invite <span className="text-on-surface font-semibold">{selectedCreatorForInvite?.name}</span>:
          </p>
          <Select
            label="Target Campaign"
            options={[
              { label: 'Q3 Lumina Pro Launch ($45,000 Budget)', value: 'cmp_101' },
              { label: 'AI Studio Creator Challenge ($25,000 Budget)', value: 'cmp_102' },
            ]}
          />
          <Input label="Proposed Deliverable Fee ($)" type="number" defaultValue="3500" />
          <Input label="Personalized Note" placeholder="We would love for you to review our AI tools..." />
        </div>
      </Modal>
    </div>
  );
};
