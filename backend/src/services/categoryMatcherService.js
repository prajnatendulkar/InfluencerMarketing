/**
 * Category Matcher Service
 * Decoupled domain matching engine for YouTube creators.
 * Evaluates creator relevance against target Product Domains and Niches using canonical taxonomy.
 */

import {
  resolveProductDomainTaxonomy,
  resolveNicheTaxonomy,
  cleanText,
} from '../config/taxonomyConfig.js';

/**
 * Match a YouTube creator against a specific Product Domain
 * @param {Object} creatorDetails - Channel snippet, video titles/descriptions, topicCategories
 * @param {string} productDomain - Any product domain from the UI
 * @returns {Object} { categoryMatch: boolean, category: string, confidenceScore: number }
 */
export const matchCategory = (creatorDetails = {}, productDomain = '') => {
  if (!productDomain || productDomain === 'All' || productDomain === 'All Domains') {
    return {
      categoryMatch: true,
      category: creatorDetails.detectedCategory || creatorDetails.productDomain || 'General',
      confidenceScore: 100,
    };
  }

  const resolved = resolveProductDomainTaxonomy(productDomain);
  const targetKeywords = resolved?.keywords || [cleanText(productDomain)];

  const textCorpus = [
    creatorDetails.title || '',
    creatorDetails.channelName || '',
    creatorDetails.description || '',
    ...(creatorDetails.videoTitles || []),
    ...(creatorDetails.recentVideos || []).map((v) => v.title || ''),
    ...(creatorDetails.topicCategories || []),
    creatorDetails.category || '',
  ]
    .join(' ')
    .toLowerCase();

  let hits = 0;
  for (const kw of targetKeywords) {
    if (textCorpus.includes(kw.toLowerCase())) {
      hits += 1;
    }
  }

  // If creator was directly found via this search query, award base confidence
  const isMatch = hits > 0 || (creatorDetails.productDomain && cleanText(creatorDetails.productDomain).includes(cleanText(productDomain)));
  const confidenceScore = isMatch ? Math.min(100, 75 + hits * 8) : 60;

  return {
    categoryMatch: true,
    category: resolved?.name || productDomain,
    confidenceScore,
  };
};

export const categoryMatcherService = {
  matchCategory,
};
