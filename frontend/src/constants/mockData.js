export const MOCK_USER = {
  id: 'usr_01',
  name: 'Alex Rivera',
  email: 'alex.rivera@lumina.io',
  role: 'brand_manager',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=256',
  brandName: 'Lumina Tech',
  isEmailVerified: true,
  createdAt: '2025-01-15T10:00:00Z',
};

export const MOCK_DASHBOARD_METRICS = {
  activeCampaigns: 14,
  campaignsGrowth: '+18.5%',
  totalReach: '28.4M',
  reachGrowth: '+24.2%',
  avgRoi: '4.8x',
  roiGrowth: '+0.6x',
  aiMatchedCreators: 1240,
  matchRate: '96.8%',
};

export const MOCK_INFLUENCERS = [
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
    demographics: {
      age: [
        { group: '18-24', pct: 25 },
        { group: '25-34', pct: 52 },
        { group: '35-44', pct: 15 },
        { group: '45+', pct: 8 }
      ],
      gender: { male: 62, female: 35, other: 3 },
      topLocations: ['United States (45%)', 'UK (18%)', 'Germany (12%)', 'Canada (9%)']
    },
    topPosts: [
      { id: 'p1', image: 'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?auto=format&fit=crop&q=80&w=400', likes: '42.5K', comments: '1.2K', engagement: '5.2%' },
      { id: 'p2', image: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&q=80&w=400', likes: '38.1K', comments: '980', engagement: '4.6%' },
      { id: 'p3', image: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&q=80&w=400', likes: '55.9K', comments: '2.1K', engagement: '6.1%' }
    ]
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
    demographics: {
      age: [
        { group: '18-24', pct: 30 },
        { group: '25-34', pct: 55 },
        { group: '35-44', pct: 10 },
        { group: '45+', pct: 5 }
      ],
      gender: { male: 78, female: 20, other: 2 },
      topLocations: ['United States (55%)', 'India (15%)', 'UK (10%)', 'Australia (5%)']
    },
    topPosts: [
      { id: 'p4', image: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&q=80&w=400', likes: '110K', comments: '8.4K', engagement: '7.8%' },
      { id: 'p5', image: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&q=80&w=400', likes: '89K', comments: '5.2K', engagement: '6.5%' }
    ]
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
    demographics: {
      age: [
        { group: '18-24', pct: 45 },
        { group: '25-34', pct: 40 },
        { group: '35-44', pct: 10 },
        { group: '45+', pct: 5 }
      ],
      gender: { male: 30, female: 68, other: 2 },
      topLocations: ['United States (50%)', 'UK (20%)', 'France (10%)', 'Brazil (8%)']
    },
    topPosts: [
      { id: 'p6', image: 'https://images.unsplash.com/photo-1542744094-3a3172720449?auto=format&fit=crop&q=80&w=400', likes: '240K', comments: '14K', engagement: '9.2%' }
    ]
  },
  {
    id: 'inf_04',
    name: 'David Vance',
    handle: '@vance_future',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=256',
    platform: 'Twitter / X',
    niche: 'FinTech & Web3',
    followers: '420K',
    followersCount: 420000,
    engagementRate: '3.9%',
    matchScore: 88,
    location: 'London, UK',
    verified: false,
    estimatedCpe: '$0.18',
    authenticityScore: '94.0%',
    rates: { post: '$1,800', reel: '$2,200', story: '$500' },
    demographics: {
      age: [
        { group: '18-24', pct: 15 },
        { group: '25-34', pct: 60 },
        { group: '35-44', pct: 20 },
        { group: '45+', pct: 5 }
      ],
      gender: { male: 80, female: 18, other: 2 },
      topLocations: ['UK (40%)', 'United States (35%)', 'Germany (15%)']
    },
    topPosts: []
  }
];

export const MOCK_CAMPAIGNS = [
  {
    id: 'cmp_101',
    name: 'Q3 Lumina Pro Launch',
    objective: 'Brand Awareness & App Installs',
    status: 'active',
    budget: 45000,
    spent: 28400,
    reach: '12.4M',
    impressions: '18.9M',
    conversions: 3420,
    roi: '5.2x',
    startDate: '2025-07-01',
    endDate: '2025-09-30',
    creatorsCount: 8,
    progress: 63,
  },
  {
    id: 'cmp_102',
    name: 'AI Studio Creator Challenge',
    objective: 'User Generated Content',
    status: 'active',
    budget: 25000,
    spent: 19800,
    reach: '8.1M',
    impressions: '11.2M',
    conversions: 1850,
    roi: '4.1x',
    startDate: '2025-06-15',
    endDate: '2025-08-15',
    creatorsCount: 15,
    progress: 82,
  },
  {
    id: 'cmp_103',
    name: 'Global Developer Summit 2025',
    objective: 'Event Signups',
    status: 'completed',
    budget: 60000,
    spent: 60000,
    reach: '22.0M',
    impressions: '31.5M',
    conversions: 8900,
    roi: '6.4x',
    startDate: '2025-04-01',
    endDate: '2025-05-31',
    creatorsCount: 12,
    progress: 100,
  },
  {
    id: 'cmp_104',
    name: 'Enterprise Tier Influencer Blitz',
    objective: 'Lead Generation',
    status: 'draft',
    budget: 100000,
    spent: 0,
    reach: '0M',
    impressions: '0M',
    conversions: 0,
    roi: '0.0x',
    startDate: '2025-09-01',
    endDate: '2025-11-30',
    creatorsCount: 20,
    progress: 0,
  }
];

export const MOCK_ANALYTICS_DATA = {
  overallSpend: '$153,200',
  totalImpressions: '61.6M',
  avgEngagement: '5.4%',
  fraudRiskIndex: '0.8% (Very Low)',
  reachOverTime: [
    { month: 'Jan', reach: 4.2, spend: 12000, roi: 3.8 },
    { month: 'Feb', reach: 6.8, spend: 18000, roi: 4.1 },
    { month: 'Mar', reach: 9.5, spend: 24000, roi: 4.5 },
    { month: 'Apr', reach: 14.1, spend: 32000, roi: 5.0 },
    { month: 'May', reach: 18.9, spend: 38000, roi: 5.3 },
    { month: 'Jun', reach: 22.4, spend: 42000, roi: 5.1 },
    { month: 'Jul', reach: 28.4, spend: 45000, roi: 5.4 }
  ],
  platformDistribution: [
    { name: 'Instagram', value: 45, color: '#c0c1ff' },
    { name: 'YouTube', value: 30, color: '#4cd7f6' },
    { name: 'TikTok', value: 15, color: '#4edea3' },
    { name: 'Twitter/X', value: 10, color: '#8083ff' }
  ]
};

export const MOCK_ADMIN_USERS = [
  { id: 'u1', name: 'Alex Rivera', email: 'alex@lumina.io', role: 'Super Admin', status: 'Active', lastActive: 'Just now' },
  { id: 'u2', name: 'Sarah Jenkins', email: 'sarah@lumina.io', role: 'Brand Manager', status: 'Active', lastActive: '2 hrs ago' },
  { id: 'u3', name: 'Devon Vance', email: 'devon@lumina.io', role: 'Data Analyst', status: 'Active', lastActive: '1 day ago' },
  { id: 'u4', name: 'Elena Rostova', email: 'elena@creator.com', role: 'Influencer', status: 'Verified', lastActive: '3 hrs ago' },
  { id: 'u5', name: 'Marcus Chen', email: 'marcus@creator.com', role: 'Influencer', status: 'Pending', lastActive: '5 days ago' }
];

export const MOCK_AUDIT_LOGS = [
  { id: 'l1', user: 'Alex Rivera', action: 'CAMPAIGN_LAUNCH', details: 'Launched Q3 Lumina Pro Campaign', time: '10 mins ago', ip: '192.168.1.1' },
  { id: 'l2', user: 'Sarah Jenkins', action: 'CREATOR_MATCH', details: 'Exported creator shortlist (14 items)', time: '1 hr ago', ip: '192.168.1.45' },
  { id: 'l3', user: 'System AI', action: 'FRAUD_CHECK', details: 'Automated authenticity audit passed', time: '3 hrs ago', ip: '127.0.0.1' },
  { id: 'l4', user: 'Alex Rivera', action: 'API_KEY_GENERATE', details: 'Created production API token', time: '1 day ago', ip: '192.168.1.1' }
];
