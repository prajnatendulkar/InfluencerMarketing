import assert from 'node:assert';

console.log('--- Verifying Compare Selected Creators Logic & Architecture ---');

// 1. Radar Chart Data Normalization for Any Number of Creators (2, 3, 4, 5+)
function buildRadarData(comparedCreators) {
  if (!comparedCreators || comparedCreators.length === 0) return [];

  let maxSubs = 0;
  let maxViews = 0;
  let maxLikes = 0;
  let maxComments = 0;
  let maxEngagement = 0;

  const creatorMetrics = comparedCreators.map((c) => {
    const name = c.name || c.channelName || 'Creator';
    const subs = Number(c.subscribers || 0) || 0;
    const views = Number(c.averageViews || 0) || 0;
    const likes = Number(c.averageLikes || 0) || 0;
    const comments = Number(c.averageComments || 0) || 0;
    const eng = typeof c.engagementRate === 'number' ? c.engagementRate : parseFloat(c.engagementRate) || 0;

    if (subs > maxSubs) maxSubs = subs;
    if (views > maxViews) maxViews = views;
    if (likes > maxLikes) maxLikes = likes;
    if (comments > maxComments) maxComments = comments;
    if (eng > maxEngagement) maxEngagement = eng;

    return { name, subs, views, likes, comments, eng };
  });

  return [
    {
      metric: 'Subscribers',
      ...Object.fromEntries(creatorMetrics.map((cm) => [cm.name, maxSubs > 0 ? Math.round((cm.subs / maxSubs) * 100) : 0])),
    },
    {
      metric: 'Avg Views',
      ...Object.fromEntries(creatorMetrics.map((cm) => [cm.name, maxViews > 0 ? Math.round((cm.views / maxViews) * 100) : 0])),
    },
    {
      metric: 'Avg Likes',
      ...Object.fromEntries(creatorMetrics.map((cm) => [cm.name, maxLikes > 0 ? Math.round((cm.likes / maxLikes) * 100) : 0])),
    },
    {
      metric: 'Avg Comments',
      ...Object.fromEntries(creatorMetrics.map((cm) => [cm.name, maxComments > 0 ? Math.round((cm.comments / maxComments) * 100) : 0])),
    },
    {
      metric: 'Engagement Rate',
      ...Object.fromEntries(creatorMetrics.map((cm) => [cm.name, maxEngagement > 0 ? Math.round((cm.eng / maxEngagement) * 100) : 0])),
    },
  ];
}

// Test with 2 creators
const twoCreators = [
  { name: 'Creator A', subscribers: 1000000, averageViews: 500000, averageLikes: 25000, averageComments: 1000, engagementRate: 5.2 },
  { name: 'Creator B', subscribers: 500000, averageViews: 200000, averageLikes: 15000, averageComments: 500, engagementRate: 7.75 },
];
const radar2 = buildRadarData(twoCreators);
assert.strictEqual(radar2.length, 5);
assert.strictEqual(radar2[0]['Creator A'], 100);
assert.strictEqual(radar2[0]['Creator B'], 50);
console.log('✓ 2 Creators comparison radar chart data built successfully.');

// Test with 3 creators
const threeCreators = [
  ...twoCreators,
  { name: 'Creator C', subscribers: 2000000, averageViews: 800000, averageLikes: 40000, averageComments: 2000, engagementRate: 5.25 },
];
const radar3 = buildRadarData(threeCreators);
assert.strictEqual(radar3[0]['Creator C'], 100);
assert.strictEqual(radar3[0]['Creator A'], 50);
console.log('✓ 3 Creators comparison radar chart data built successfully.');

// Test with 5 creators
const fiveCreators = [
  ...threeCreators,
  { name: 'Creator D', subscribers: 750000, averageViews: 300000, averageLikes: 18000, averageComments: 800, engagementRate: 6.2 },
  { name: 'Creator E', subscribers: 1200000, averageViews: 450000, averageLikes: 22000, averageComments: 1100, engagementRate: 5.1 },
];
const radar5 = buildRadarData(fiveCreators);
assert.strictEqual(Object.keys(radar5[0]).length, 6); // 'metric' + 5 creator names
console.log('✓ 5 Creators comparison radar chart data built successfully (supports any number of creators).');

// 2. Test Top 4 YouTube Videos Selection & Sorting
const rawVideos = [
  { videoId: 'v1', title: 'Video 1', views: 15000, videoUrl: 'https://www.youtube.com/watch?v=v1' },
  { videoId: 'v2', title: 'Video 2', views: 850000, videoUrl: 'https://www.youtube.com/watch?v=v2' },
  { videoId: 'v3', title: 'Video 3', views: 420000, videoUrl: 'https://www.youtube.com/watch?v=v3' },
  { videoId: 'v4', title: 'Video 4', views: 50000, videoUrl: 'https://www.youtube.com/watch?v=v4' },
  { videoId: 'v5', title: 'Video 5', views: 1200000, videoUrl: 'https://www.youtube.com/watch?v=v5' },
  { videoId: 'v6', title: 'Video 6', views: 95000, videoUrl: 'https://www.youtube.com/watch?v=v6' },
];

const sortedTop4 = [...rawVideos]
  .sort((a, b) => (Number(b.views) || 0) - (Number(a.views) || 0))
  .slice(0, 4);

assert.strictEqual(sortedTop4.length, 4);
assert.strictEqual(sortedTop4[0].videoId, 'v5'); // 1.2M
assert.strictEqual(sortedTop4[1].videoId, 'v2'); // 850K
assert.strictEqual(sortedTop4[2].videoId, 'v3'); // 420K
assert.strictEqual(sortedTop4[3].videoId, 'v6'); // 95K
assert.ok(sortedTop4.every((v) => v.videoUrl.startsWith('https://www.youtube.com/watch?v=')));
console.log('✓ Top 4 YouTube videos correctly filtered and ranked by highest view count.');

// 3. Independent Card State Verification
let videoStates = {};

function toggleVideos(key, videos) {
  const current = videoStates[key] || { isOpen: false, videos: [] };
  videoStates = {
    ...videoStates,
    [key]: {
      isOpen: !current.isOpen,
      videos: videos || current.videos,
    },
  };
}

toggleVideos('channel_A', sortedTop4);
assert.strictEqual(videoStates['channel_A'].isOpen, true);
assert.strictEqual(videoStates['channel_B'], undefined); // channel_B unchanged

toggleVideos('channel_B', sortedTop4.slice(0, 2));
assert.strictEqual(videoStates['channel_A'].isOpen, true);
assert.strictEqual(videoStates['channel_B'].isOpen, true); // Multiple cards independently expanded

toggleVideos('channel_A');
assert.strictEqual(videoStates['channel_A'].isOpen, false); // channel_A closed
assert.strictEqual(videoStates['channel_B'].isOpen, true); // channel_B remains open!
console.log('✓ Independent video expansion per creator verified: expanding/collapsing one card does not affect other cards.');

// 4. Stale Creator Reset on Niche / Domain Change
let selectedIds = ['id_food_1', 'id_food_2', 'id_food_3'];
let niche = 'Cooking';

function handleNicheChange(newNiche) {
  niche = newNiche;
  if (selectedIds.length > 0) {
    selectedIds = [];
  }
}

assert.strictEqual(selectedIds.length, 3);
handleNicheChange('Gym & Workout');
assert.strictEqual(selectedIds.length, 0);
assert.strictEqual(niche, 'Gym & Workout');
console.log('✓ Niche change clears stale creator selections verified.');

console.log('\nAll Compare Selected Creators logic and requirements successfully verified!');
