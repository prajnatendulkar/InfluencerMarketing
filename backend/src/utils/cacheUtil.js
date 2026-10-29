/**
 * Lightweight zero-dependency in-memory TTL Cache with Request Deduplication
 */

const cacheStore = new Map();
const inFlightRequests = new Map();

/**
 * Get a value from cache if it exists and has not expired.
 */
export const getCache = (key) => {
  const item = cacheStore.get(key);
  if (!item) return null;
  if (Date.now() > item.expiresAt) {
    cacheStore.delete(key);
    return null;
  }
  return item.value;
};

export const getStaleCache = (key) => {
  const item = cacheStore.get(key);
  return item ? item.value : null;
};

/**
 * Store a value in cache with a TTL (in seconds).
 */
export const setCache = (key, value, ttlSeconds = 600) => {
  if (value === undefined || value === null) return;
  const expiresAt = Date.now() + ttlSeconds * 1000;
  cacheStore.set(key, { value, expiresAt });
};

/**
 * Deduplicate in-flight promises and cache successful results.
 */
export const getOrSetPromise = async (key, fn, ttlSeconds = 600) => {
  // 1. Check cache
  const cachedValue = getCache(key);
  if (cachedValue !== null) {
    return cachedValue;
  }

  // 2. Check if identical request is already in-flight
  if (inFlightRequests.has(key)) {
    return inFlightRequests.get(key);
  }

  // 3. Execute request and store pending promise
  const promise = (async () => {
    try {
      const result = await fn();
      setCache(key, result, ttlSeconds);
      return result;
    } finally {
      inFlightRequests.delete(key);
    }
  })();

  inFlightRequests.set(key, promise);
  return promise;
};

/**
 * Clear expired entries periodically
 */
setInterval(() => {
  const now = Date.now();
  for (const [key, item] of cacheStore.entries()) {
    if (now > item.expiresAt) {
      cacheStore.delete(key);
    }
  }
}, 60000);

export default { getCache, setCache, getOrSetPromise };
