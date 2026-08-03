import { Influencer } from '../models/Influencer.js';

const MOCK_INFLUENCERS_BACKEND = [
  {
    id: 'inf_01',
    name: 'Elena Rostova',
    handle: '@elena.tech',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=256',
    platform: 'Instagram',
    niche: 'Tech & Lifestyle',
    followers: '850K',
    followersCount: 850000,
    engagementRate: '4.8%',
    matchScore: 98,
    location: 'San Francisco, CA',
    verified: true,
    estimatedCpe: '$0.12',
    authenticityScore: '99.2%',
    rates: { post: '$2,500', reel: '$4,000', story: '$800' },
  },
  {
    id: 'inf_02',
    name: 'Marcus Chen',
    handle: '@marcus_ai',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=256',
    platform: 'YouTube',
    niche: 'AI & Engineering',
    followers: '1.2M',
    followersCount: 1200000,
    engagementRate: '6.2%',
    matchScore: 95,
    location: 'Austin, TX',
    verified: true,
    estimatedCpe: '$0.08',
    authenticityScore: '97.8%',
    rates: { post: '$5,000', reel: '$6,500', story: '$1,500' },
  },
  {
    id: 'inf_03',
    name: 'Sophia Sterling',
    handle: '@sophia.visuals',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=256',
    platform: 'TikTok',
    niche: 'Design & Creative Tools',
    followers: '2.4M',
    followersCount: 2400000,
    engagementRate: '8.5%',
    matchScore: 92,
    location: 'New York, NY',
    verified: true,
    estimatedCpe: '$0.05',
    authenticityScore: '96.5%',
    rates: { post: '$3,800', reel: '$4,500', story: '$1,000' },
  },
];

export const influencerService = {
  async getAll(query = {}) {
    try {
      const items = await Influencer.find();
      if (items && items.length > 0) return items;
    } catch (e) {}
    return MOCK_INFLUENCERS_BACKEND;
  },

  async getById(id) {
    try {
      const item = await Influencer.findById(id);
      if (item) return item;
    } catch (e) {}
    return MOCK_INFLUENCERS_BACKEND.find((i) => i.id === id) || MOCK_INFLUENCERS_BACKEND[0];
  },

  async compare(ids = []) {
    return MOCK_INFLUENCERS_BACKEND.filter((i) => ids.includes(i.id));
  },
};
