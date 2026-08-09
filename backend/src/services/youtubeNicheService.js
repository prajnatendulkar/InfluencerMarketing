/**
 * YouTube Creator Niche & Product Domain Classification Service
 * Analyzes real YouTube Data API v3 metadata using a weighted keyword & semantic scoring algorithm.
 * Decoupled from the YouTube API fetch service for future ML/DL model replacement.
 */

import { YOUTUBE_NICHE_CONFIG } from '../config/youtubeNicheKeywords.js';

// Text normalization helper
const normalizeText = (text = '') => {
  if (!text || typeof text !== 'string') return '';
  return text
    .toLowerCase()
    .replace(/[^\w\s]/gi, ' ') // Replace punctuation with space
    .replace(/\s+/g, ' ') // Collapse spaces
    .trim();
};

/**
 * Classify creator niche and product domain based on REAL YouTube metadata
 * @param {Object} creatorData - Metadata returned from YouTube Data API v3
 * @param {String} targetProductDomain - Target Product Domain filter (Food, Fitness, Cosmetics, or All)
 * @param {String} targetNiche - Target Niche filter (e.g. Cooking, Gym, Makeup, or All Niches)
 * @returns {Object} { productDomain, niche, nicheConfidence, matchedKeywords, productDomainMatch }
 */
export const classifyCreator = (creatorData = {}, targetProductDomain = '', targetNiche = '') => {
  const {
    channelName = '',
    description = '',
    keywords = '',
    recentVideos = [],
    topicCategories = [],
    category = '',
  } = creatorData;

  // 1. Prepare normalized metadata blocks
  const normTitle = normalizeText(channelName);
  const normDesc = normalizeText(description);
  const normKeywords = normalizeText(keywords);

  const videoTitles = recentVideos.map((v) => normalizeText(v.title || '')).join(' ');
  const videoDescs = recentVideos.map((v) => normalizeText(v.description || '')).join(' ');
  const topicsText = topicCategories.map((t) => normalizeText(t.replace(/.*\/wiki\//, ''))).join(' ');
  const categoryText = normalizeText(category);

  // 2. Build candidate domain list
  const domainsToEvaluate = [];
  if (targetProductDomain && YOUTUBE_NICHE_CONFIG[targetProductDomain]) {
    domainsToEvaluate.push(YOUTUBE_NICHE_CONFIG[targetProductDomain]);
  } else {
    domainsToEvaluate.push(
      YOUTUBE_NICHE_CONFIG.Food,
      YOUTUBE_NICHE_CONFIG.Fitness,
      YOUTUBE_NICHE_CONFIG.Cosmetics
    );
  }

  let bestMatch = {
    domain: 'Unknown',
    niche: 'Unknown',
    score: 0,
    confidence: 0,
    matchedKeywords: [],
  };

  const MIN_SCORE_THRESHOLD = 3.0; // Minimum weighted score required to declare a valid niche match

  // 3. Evaluate each domain & sub-niche
  for (const domainObj of domainsToEvaluate) {
    const domainName = domainObj.domainName;

    for (const [nicheName, keywordList] of Object.entries(domainObj.niches)) {
      let nicheScore = 0;
      const matchedKwSet = new Set();

      for (const kw of keywordList) {
        const normKw = normalizeText(kw);
        if (!normKw) continue;

        const kwRegex = new RegExp(`\\b${normKw}\\b`, 'i');

        // Channel Title match (Weight: 3.5)
        if (kwRegex.test(normTitle)) {
          nicheScore += 3.5;
          matchedKwSet.add(kw);
        }

        // Channel Description match (Weight: 2.5)
        if (kwRegex.test(normDesc)) {
          nicheScore += 2.5;
          matchedKwSet.add(kw);
        }

        // Branding Keywords match (Weight: 2.0)
        if (kwRegex.test(normKeywords)) {
          nicheScore += 2.0;
          matchedKwSet.add(kw);
        }

        // Recent Video Titles match (Weight: 1.5)
        if (kwRegex.test(videoTitles)) {
          nicheScore += 1.5;
          matchedKwSet.add(kw);
        }

        // Recent Video Descriptions match (Weight: 1.0)
        if (kwRegex.test(videoDescs)) {
          nicheScore += 1.0;
          matchedKwSet.add(kw);
        }

        // YouTube Topic Categories or Category match (Weight: 1.0)
        if (kwRegex.test(topicsText) || kwRegex.test(categoryText)) {
          nicheScore += 1.0;
          matchedKwSet.add(kw);
        }
      }

      if (nicheScore > bestMatch.score) {
        bestMatch = {
          domain: domainName,
          niche: nicheName,
          score: nicheScore,
          matchedKeywords: Array.from(matchedKwSet),
        };
      }
    }
  }

  // 4. Calculate confidence score (normalized between 0.00 and 1.00)
  if (bestMatch.score < MIN_SCORE_THRESHOLD) {
    return {
      productDomain: targetProductDomain && targetProductDomain !== 'All Domains' && targetProductDomain !== 'All' ? targetProductDomain : 'Unknown',
      niche: 'Unknown',
      nicheConfidence: 0.0,
      matchedKeywords: [],
      productDomainMatch: false,
    };
  }

  // Max realistic score is around 25.0
  const confidence = Math.min(0.99, Math.max(0.65, Number((0.60 + (bestMatch.score / 35.0)).toFixed(2))));

  // Check product domain match
  const isDomainMatch =
    !targetProductDomain ||
    targetProductDomain === 'All Domains' ||
    targetProductDomain === 'All' ||
    bestMatch.domain.toLowerCase() === targetProductDomain.toLowerCase();

  return {
    productDomain: bestMatch.domain,
    niche: bestMatch.niche,
    nicheConfidence: confidence,
    matchedKeywords: bestMatch.matchedKeywords.slice(0, 10),
    productDomainMatch: isDomainMatch,
  };
};

export const youtubeNicheService = {
  classifyCreator,
};
