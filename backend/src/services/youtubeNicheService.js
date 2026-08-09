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
 * @param {String} targetProductDomain - Target Product Domain filter
 * @param {String} targetNiche - Target Niche filter
 * @returns {Object} { productDomain, primaryProductDomain, secondaryProductDomains, categoryMatch, categoryConfidence, niche, nicheConfidence, matchedKeywords, productDomainMatch }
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

  // 2. Collect unique domain configurations
  const uniqueDomainConfigs = [];
  const processedDomainNames = new Set();

  for (const [key, config] of Object.entries(YOUTUBE_NICHE_CONFIG)) {
    if (config && config.domainName && !processedDomainNames.has(config.domainName)) {
      processedDomainNames.add(config.domainName);
      uniqueDomainConfigs.push(config);
    }
  }

  const MIN_SCORE_THRESHOLD = 3.0; // Minimum weighted score required for valid category match

  let bestMatch = {
    domain: 'General',
    niche: 'General',
    score: 0,
    matchedKeywords: [],
  };

  const domainScoresMap = new Map();

  // 3. Evaluate each domain & sub-niche
  for (const domainObj of uniqueDomainConfigs) {
    const domainName = domainObj.domainName;
    let totalDomainScore = 0;

    for (const [nicheName, keywordList] of Object.entries(domainObj.niches || {})) {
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

      if (nicheScore > 0) {
        totalDomainScore += nicheScore;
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

    if (totalDomainScore > 0) {
      domainScoresMap.set(domainName, totalDomainScore);
    }
  }

  // 4. Calculate secondary domains & confidence scores
  const sortedDomains = Array.from(domainScoresMap.entries())
    .sort((a, b) => b[1] - a[1])
    .map((entry) => entry[0]);

  const primaryProductDomain = bestMatch.score >= MIN_SCORE_THRESHOLD ? bestMatch.domain : (targetProductDomain || 'General');
  const secondaryProductDomains = sortedDomains.filter((d) => d !== primaryProductDomain).slice(0, 3);
  const categoryMatch = bestMatch.score >= MIN_SCORE_THRESHOLD;

  // Confidence normalized between 0.65 and 0.99
  const confidence = categoryMatch
    ? Math.min(0.99, Math.max(0.65, Number((0.60 + bestMatch.score / 35.0).toFixed(2))))
    : 0.0;

  // Check product domain match
  const isDomainMatch =
    !targetProductDomain ||
    targetProductDomain === 'All Domains' ||
    targetProductDomain === 'All' ||
    primaryProductDomain.toLowerCase().includes(targetProductDomain.toLowerCase()) ||
    targetProductDomain.toLowerCase().includes(primaryProductDomain.toLowerCase());

  return {
    productDomain: primaryProductDomain,
    primaryProductDomain,
    secondaryProductDomains,
    categoryMatch,
    categoryConfidence: confidence,
    niche: bestMatch.niche !== 'Unknown' ? bestMatch.niche : 'General',
    nicheConfidence: confidence,
    matchedKeywords: bestMatch.matchedKeywords.slice(0, 10),
    productDomainMatch: isDomainMatch,
  };
};

export const youtubeNicheService = {
  classifyCreator,
};
