/**
 * Category Matcher Service
 * Decoupled domain matching engine for YouTube creators.
 * Evaluates creator relevance against target Product Domains (Food, Fitness, Cosmetics).
 * Designed for modularity to allow future ML/DL model drop-in replacement.
 */

const DOMAIN_KEYWORDS = {
  Food: [
    'food', 'cooking', 'recipe', 'recipes', 'kitchen', 'chef', 'bake', 'baking', 
    'restaurant', 'eat', 'eating', 'culinary', 'dish', 'meal', 'taste', 'gourmet', 
    'snack', 'dinner', 'dessert', 'street food', 'cook', 'mukbang', 'foodie', 'flavor'
  ],
  Fitness: [
    'fitness', 'workout', 'gym', 'health', 'exercise', 'bodybuilding', 'muscle', 
    'crossfit', 'yoga', 'cardio', 'weightloss', 'weight loss', 'training', 'athlete', 
    'calisthenics', 'diet', 'physique', 'lifting', 'trainer', 'sports', 'run', 'runner'
  ],
  Cosmetics: [
    'beauty', 'makeup', 'skincare', 'cosmetics', 'glam', 'hair', 'hairstyle', 
    'lipstick', 'fashion', 'dermatology', 'glow', 'tutorial', 'transformation', 
    'unboxing', 'routine', 'skin care', 'aesthetic', 'cosmetic', 'fragrance', 'lips'
  ],
};

const DOMAIN_TOPICS = {
  Food: ['Food', 'Cooking', 'Cuisine', 'Lifestyle'],
  Fitness: ['Fitness', 'Health', 'Physical fitness', 'Sport', 'Sports'],
  Cosmetics: ['Beauty', 'Fashion', 'Cosmetics', 'Lifestyle'],
};

/**
 * Match a YouTube creator against a specific Product Domain
 * @param {Object} creatorDetails - Channel snippet, video titles/descriptions, topicCategories
 * @param {string} productDomain - 'Food', 'Fitness', 'Cosmetics'
 * @returns {Object} { categoryMatch: boolean, category: string, confidenceScore: number }
 */
export const matchCategory = (creatorDetails = {}, productDomain = '') => {
  if (!productDomain || productDomain === 'All') {
    return {
      categoryMatch: true,
      category: creatorDetails.detectedCategory || 'General',
      confidenceScore: 100,
    };
  }

  const targetDomain = findKeyCaseInsensitive(DOMAIN_KEYWORDS, productDomain);
  if (!targetDomain) {
    return {
      categoryMatch: false,
      category: 'General',
      confidenceScore: 0,
    };
  }

  // Aggregate all available text signals from YouTube Data API
  const textCorpus = [
    creatorDetails.title || '',
    creatorDetails.description || '',
    ...(creatorDetails.videoTitles || []),
    ...(creatorDetails.videoDescriptions || []),
    ...(creatorDetails.topicCategories || []),
    creatorDetails.category || '',
  ]
    .join(' ')
    .toLowerCase();

  // 1. Check direct keyword hits
  const targetKeywords = DOMAIN_KEYWORDS[targetDomain] || [];
  let keywordHitCount = 0;
  for (const kw of targetKeywords) {
    if (textCorpus.includes(kw.toLowerCase())) {
      keywordHitCount += 1;
    }
  }

  // 2. Check YouTube topic category hits
  const targetTopics = DOMAIN_TOPICS[targetDomain] || [];
  let topicHitCount = 0;
  if (creatorDetails.topicCategories && Array.isArray(creatorDetails.topicCategories)) {
    for (const topicUrl of creatorDetails.topicCategories) {
      for (const topicName of targetTopics) {
        if (topicUrl.toLowerCase().includes(topicName.toLowerCase())) {
          topicHitCount += 2;
        }
      }
    }
  }

  const totalScore = keywordHitCount + topicHitCount;
  const isMatch = totalScore > 0;
  const confidenceScore = Math.min(100, totalScore * 20);

  // Determine best matching category string
  let detectedCategory = 'General';
  if (isMatch) {
    detectedCategory = targetDomain;
  } else {
    // Check if creator matches any other domain
    for (const [dom, kws] of Object.entries(DOMAIN_KEYWORDS)) {
      if (kws.some((kw) => textCorpus.includes(kw))) {
        detectedCategory = dom;
        break;
      }
    }
  }

  return {
    categoryMatch: isMatch,
    category: detectedCategory,
    confidenceScore: isMatch ? confidenceScore : 0,
  };
};

// Case-insensitive key lookup helper
function findKeyCaseInsensitive(obj, key) {
  const foundKey = Object.keys(obj).find((k) => k.toLowerCase() === key.toLowerCase());
  return foundKey || null;
}

export const categoryMatcherService = {
  matchCategory,
};
