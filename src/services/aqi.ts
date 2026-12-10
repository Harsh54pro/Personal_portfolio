/**
 * New Delhi AQI adapter (AGENTS.md §8).
 *
 * Provider (beta, pending owner approval): Open-Meteo Air Quality API.
 *  - Keyless, CORS-enabled (verified 2026-12-10: `access-control-allow-origin: *`),
 *    free for non-commercial use with attribution (CC BY 4.0).
 *  - Values are MODELLED (CAMS global forecast, ~40 km grid) for the New Delhi
 *    city-centre coordinates — not a CPCB station observation. The UI says so.
 *  - Scale: US AQI (EPA breakpoints). We show US EPA categories only and never
 *    mix them with Indian NAQI categories.
 * No secret is involved, so nothing sensitive can reach the client bundle.
 */

export const DELHI = { city: 'New Delhi', latitude: 28.6139, longitude: 77.209 } as const;

export const AQI_SOURCE = {
  name: 'Open-Meteo Air Quality API (CAMS model data)',
  url: 'https://open-meteo.com/en/docs/air-quality-api',
} as const;

export const AQI_ENDPOINT =
  'https://air-quality-api.open-meteo.com/v1/air-quality' +
  `?latitude=${DELHI.latitude}&longitude=${DELHI.longitude}` +
  '&current=us_aqi,pm2_5,pm10&timezone=Asia%2FKolkata&timeformat=unixtime';

/** Proposed stale threshold; provider updates hourly. */
export const STALE_AFTER_MS = 3 * 60 * 60 * 1000;
export const FETCH_TIMEOUT_MS = 8000;
const CACHE_MS = 10 * 60 * 1000;

export interface AqiReading {
  city: string;
  index: number;
  scale: 'US AQI (EPA)';
  category: string;
  /** Time the value is valid for (model hour), as reported by the provider. */
  observedAt: Date;
  fetchedAt: Date;
  source: string;
  sourceUrl: string;
  coverage: string;
  pm25?: number;
  pm10?: number;
}

export type AqiErrorKind = 'offline' | 'timeout' | 'network' | 'quota' | 'http' | 'invalid';

export class AqiError extends Error {
  constructor(public kind: AqiErrorKind, message: string) {
    super(message);
  }
}

/** US EPA AQI categories. */
export function usAqiCategory(index: number): { label: string; color: string } {
  if (index <= 50) return { label: 'Good', color: '#3fa34d' };
  if (index <= 100) return { label: 'Moderate', color: '#d9b310' };
  if (index <= 150) return { label: 'Unhealthy for Sensitive Groups', color: '#e8772e' };
  if (index <= 200) return { label: 'Unhealthy', color: '#d23c3c' };
  if (index <= 300) return { label: 'Very Unhealthy', color: '#8e3ea8' };
  return { label: 'Hazardous', color: '#7e0023' };
}

const finiteNumber = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

/** Validates and normalizes the provider JSON. Throws AqiError('invalid') on bad data. */
export function parseOpenMeteo(json: unknown, fetchedAt = new Date()): AqiReading {
  const root = json as { current?: Record<string, unknown> } | null;
  const cur = root && typeof root === 'object' ? root.current : undefined;
  if (!cur || typeof cur !== 'object') throw new AqiError('invalid', 'Response has no current reading.');
  const { time, us_aqi, pm2_5, pm10 } = cur as Record<string, unknown>;
  if (!finiteNumber(time) || time <= 0) throw new AqiError('invalid', 'Reading has no valid timestamp.');
  if (!finiteNumber(us_aqi) || us_aqi < 0 || us_aqi > 1000) throw new AqiError('invalid', 'Reading has no valid AQI value.');
  const index = Math.round(us_aqi);
  return {
    city: DELHI.city,
    index,
    scale: 'US AQI (EPA)',
    category: usAqiCategory(index).label,
    observedAt: new Date(time * 1000),
    fetchedAt,
    source: AQI_SOURCE.name,
    sourceUrl: AQI_SOURCE.url,
    coverage: `Modelled estimate for ${DELHI.city} city centre (${DELHI.latitude}°N, ${DELHI.longitude}°E), not a single station`,
    pm25: finiteNumber(pm2_5) ? pm2_5 : undefined,
    pm10: finiteNumber(pm10) ? pm10 : undefined,
  };
}

export function isStale(reading: Pick<AqiReading, 'observedAt'>, now = new Date(), thresholdMs = STALE_AFTER_MS): boolean {
  return now.getTime() - reading.observedAt.getTime() > thresholdMs;
}

/** Formats a time in India Standard Time, e.g. "10 Dec 2026, 16:30 IST". */
export function formatIst(date: Date): string {
  const s = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
  return `${s} IST`;
}

let cache: { reading: AqiReading; at: number } | null = null;

export function clearAqiCache() {
  cache = null;
}

export async function fetchDelhiAqi(opts: { fetchImpl?: typeof fetch; signal?: AbortSignal; now?: () => number } = {}): Promise<AqiReading> {
  const now = opts.now ?? Date.now;
  if (cache && now() - cache.at < CACHE_MS) return cache.reading;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) throw new AqiError('offline', 'You appear to be offline.');

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort('timeout'), FETCH_TIMEOUT_MS);
  const onAbort = () => controller.abort('cancelled');
  opts.signal?.addEventListener('abort', onAbort);
  try {
    let res: Response;
    try {
      res = await (opts.fetchImpl ?? fetch)(AQI_ENDPOINT, { signal: controller.signal });
    } catch {
      if (controller.signal.reason === 'timeout') throw new AqiError('timeout', 'The AQI service took too long to respond.');
      throw new AqiError('network', 'Could not reach the AQI service.');
    }
    if (res.status === 429) throw new AqiError('quota', 'The AQI service rate limit was reached. Try again later.');
    if (!res.ok) throw new AqiError('http', `The AQI service returned HTTP ${res.status}.`);
    let json: unknown;
    try {
      json = await res.json();
    } catch {
      throw new AqiError('invalid', 'The AQI service returned unreadable data.');
    }
    const reading = parseOpenMeteo(json, new Date(now()));
    cache = { reading, at: now() };
    return reading;
  } finally {
    clearTimeout(timer);
    opts.signal?.removeEventListener('abort', onAbort);
  }
}
