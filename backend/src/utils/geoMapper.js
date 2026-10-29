/**
 * Reusable ISO Country Code to Geographic Region Mapping Utility (Backend)
 */

export const COUNTRY_TO_REGION = {
  US: 'North America',
  CA: 'North America',
  MX: 'North America',
  BR: 'South America',
  AR: 'South America',
  CL: 'South America',
  CO: 'South America',
  PE: 'South America',
  GB: 'Europe',
  DE: 'Europe',
  FR: 'Europe',
  IT: 'Europe',
  ES: 'Europe',
  NL: 'Europe',
  SE: 'Europe',
  NO: 'Europe',
  PL: 'Europe',
  RU: 'Europe',
  IN: 'South Asia',
  PK: 'South Asia',
  BD: 'South Asia',
  LK: 'South Asia',
  NP: 'South Asia',
  JP: 'East Asia',
  KR: 'East Asia',
  CN: 'East Asia',
  TW: 'East Asia',
  HK: 'East Asia',
  SG: 'Southeast Asia',
  ID: 'Southeast Asia',
  MY: 'Southeast Asia',
  TH: 'Southeast Asia',
  PH: 'Southeast Asia',
  VN: 'Southeast Asia',
  AE: 'Middle East',
  SA: 'Middle East',
  IL: 'Middle East',
  EG: 'Middle East',
  TR: 'Middle East',
  ZA: 'Africa',
  NG: 'Africa',
  KE: 'Africa',
  MA: 'Africa',
  AU: 'Oceania',
  NZ: 'Oceania',
};

export const countryToRegion = (countryCode) => {
  if (!countryCode || typeof countryCode !== 'string') return 'Unknown';
  const code = countryCode.toUpperCase().trim();
  return COUNTRY_TO_REGION[code] || 'Unknown';
};

export { REGION_TAXONOMY, resolveRegionTaxonomy } from '../config/taxonomyConfig.js';

