import { ApiResponse } from '../utils/apiError.js';

export const getPlatformAnalytics = async (req, res, next) => {
  try {
    const data = {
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
    res.status(200).json(new ApiResponse(200, data, 'Platform analytics retrieved'));
  } catch (error) {
    next(error);
  }
};

export const getAdminStats = async (req, res, next) => {
  try {
    const users = [
      { id: 'u1', name: 'Alex Rivera', email: 'alex@lumina.io', role: 'Super Admin', status: 'Active', lastActive: 'Just now' },
      { id: 'u2', name: 'Sarah Jenkins', email: 'sarah@lumina.io', role: 'Brand Manager', status: 'Active', lastActive: '2 hrs ago' },
      { id: 'u3', name: 'Devon Vance', email: 'devon@lumina.io', role: 'Data Analyst', status: 'Active', lastActive: '1 day ago' },
    ];
    const logs = [
      { id: 'l1', user: 'Alex Rivera', action: 'CAMPAIGN_LAUNCH', details: 'Launched Q3 Lumina Pro Campaign', time: '10 mins ago', ip: '192.168.1.1' },
      { id: 'l2', user: 'Sarah Jenkins', action: 'CREATOR_MATCH', details: 'Exported creator shortlist (14 items)', time: '1 hr ago', ip: '192.168.1.45' },
    ];
    res.status(200).json(new ApiResponse(200, { users, logs }, 'Admin directory & audit logs retrieved'));
  } catch (error) {
    next(error);
  }
};
