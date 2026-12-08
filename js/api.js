/* AniWave — Live Jikan v4 API client
 * Wraps the live Jikan / MyAnimeList REST API with:
 *   - a token bucket that respects Jikan's limits (3 req/s, 60 req/min)
 *   - retries with backoff for 429, 5xx and network errors
 *   - a short-TTL in-memory cache (Jikan itself caches responses for 24h)
 *   - live status reporting for the UI via an `apistatus` event
 * Usage: const j = await apiFetch('/top/anime?limit=10');
 */
const API = 'https://api.jikan.moe/v4';

const RATE = {
  perSecond: 3,        // Jikan: 3 requests / second
  perMinute: 60,       // Jikan: 60 requests / minute
  retries: 3,          // attempts after the first one
  retryAfterMs: 1200,  // wait when a 429 has no Retry-After header
  backoffMs: 600,      // base backoff for 5xx / network retries
  cacheTtl: 10 * 60 * 1000,
  fetchTimeoutMs: 8000 // abort hung requests so the UI can fall back
};

const apiCache = {};
let apiStatus = 'live';

/* Token bucket: refills 3 tokens per second and 60 per minute. */
const bucket = { tokens: 0, secAt: 0, minTokens: 0, minAt: 0 };
function refillBucket(now) {
  if (!bucket.secAt) { bucket.secAt = now; bucket.tokens = RATE.perSecond; }
  const secSteps = Math.floor((now - bucket.secAt) / 1000);
  if (secSteps > 0) {
    bucket.tokens = Math.min(RATE.perSecond, bucket.tokens + secSteps * RATE.perSecond);
    bucket.secAt += secSteps * 1000;
  }
  if (!bucket.minAt) { bucket.minAt = now; bucket.minTokens = RATE.perMinute; }
  const minSteps = Math.floor((now - bucket.minAt) / 60000);
  if (minSteps > 0) {
    bucket.minTokens = Math.min(RATE.perMinute, bucket.minTokens + minSteps * RATE.perMinute);
    bucket.minAt += minSteps * 60000;
  }
}
async function acquireToken() {
  let now = Date.now();
  for (;;) {
    refillBucket(now);
    if (bucket.tokens > 0 && bucket.minTokens > 0) { bucket.tokens--; bucket.minTokens--; return; }
    const secWait = 1000 - (now - bucket.secAt);
    const minWait = 60000 - (now - bucket.minAt);
    await apiSleep(Math.max(20, Math.min(secWait, minWait)));
    now = Date.now();
  }
}
function apiSleep(ms) { return new Promise(r => setTimeout(r, ms)); }

function setApiStatus(status) {
  if (apiStatus === status) return;
  apiStatus = status;
  window.dispatchEvent(new CustomEvent('apistatus', { detail: status }));
}

function apiGetCached(path) {
  const hit = apiCache[path];
  return hit && (Date.now() - hit.at) < RATE.cacheTtl ? hit.data : null;
}

/* Live request. Returns parsed JSON, or null when the API is unreachable
 * (after retries) so callers can fall back to the offline catalogue. */
async function apiFetch(path, useCache = true) {
  if (useCache) {
    const cached = apiGetCached(path);
    if (cached !== null) return cached;
  }
  for (let attempt = 0; attempt <= RATE.retries; attempt++) {
    let r;
    try {
      await acquireToken();
      // Timeout: without this, a hung/slow connection leaves the UI on
      // skeletons forever. Aborting turns it into a normal retry/fallback.
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), RATE.fetchTimeoutMs);
      try {
        r = await fetch(API + path, { headers: { 'Accept': 'application/json' }, signal: ctrl.signal });
      } finally {
        clearTimeout(timer);
      }
    } catch (e) {
      setApiStatus('offline');
      if (attempt === RATE.retries) { console.warn('API request failed', path, e); return null; }
      await apiSleep(RATE.backoffMs * (attempt + 1));
      continue;
    }

    if (r.status === 429) {
      setApiStatus('rate-limited');
      const retryAfter = parseFloat(r.headers.get('Retry-After') || '0');
      // Cap the wait so a large Retry-After can't stall the UI for ages.
      const wait = Math.min((retryAfter > 0 ? retryAfter * 1000 : RATE.retryAfterMs) * (attempt + 1), 5000);
      await apiSleep(wait);
      continue;
    }

    if (r.ok) {
      setApiStatus('live');
      const j = await r.json();
      if (useCache) apiCache[path] = { at: Date.now(), data: j };
      return j;
    }

    setApiStatus('offline');
    const retryable = r.status >= 500;
    if (retryable && attempt < RATE.retries) {
      await apiSleep(RATE.backoffMs * (attempt + 1));
      continue;
    }
    console.warn('API request failed', path, 'status', r.status);
    return null;
  }
  return null;
}
