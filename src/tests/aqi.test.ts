import { beforeEach, describe, expect, it } from 'vitest';
import { AQI_ENDPOINT, AqiError, clearAqiCache, fetchDelhiAqi, formatIst, isStale, parseOpenMeteo, usAqiCategory } from '../services/aqi';

const sample = { current: { time: 1796900400, interval: 3600, us_aqi: 149, pm2_5: 54.9, pm10: 68.5 } };

const fakeResponse = (status: number, body: unknown, badJson = false) =>
  ({
    ok: status >= 200 && status < 300,
    status,
    json: async () => {
      if (badJson) throw new SyntaxError('bad');
      return body;
    },
  }) as unknown as Response;

describe('AQI adapter', () => {
  beforeEach(() => clearAqiCache());

  it('targets New Delhi coordinates, never the visitor location', () => {
    expect(AQI_ENDPOINT).toContain('latitude=28.6139');
    expect(AQI_ENDPOINT).toContain('longitude=77.209');
    expect(AQI_ENDPOINT).not.toMatch(/key|token/i);
  });

  it('parses a valid reading and keeps the provider timestamp', () => {
    const r = parseOpenMeteo(sample, new Date('2026-12-10T12:00:00Z'));
    expect(r.city).toBe('New Delhi');
    expect(r.index).toBe(149);
    expect(r.scale).toBe('US AQI (EPA)');
    expect(r.category).toBe('Unhealthy for Sensitive Groups');
    expect(r.observedAt.getTime()).toBe(1796900400 * 1000);
    expect(r.pm25).toBe(54.9);
  });

  it('rejects invalid data', () => {
    expect(() => parseOpenMeteo(null)).toThrow(AqiError);
    expect(() => parseOpenMeteo({})).toThrow(AqiError);
    expect(() => parseOpenMeteo({ current: { time: 1796900400, us_aqi: 'high' } })).toThrow(AqiError);
    expect(() => parseOpenMeteo({ current: { time: 1796900400, us_aqi: -3 } })).toThrow(AqiError);
    expect(() => parseOpenMeteo({ current: { us_aqi: 50 } })).toThrow(AqiError);
  });

  it('uses US EPA category breakpoints only', () => {
    expect(usAqiCategory(0).label).toBe('Good');
    expect(usAqiCategory(50).label).toBe('Good');
    expect(usAqiCategory(51).label).toBe('Moderate');
    expect(usAqiCategory(151).label).toBe('Unhealthy');
    expect(usAqiCategory(250).label).toBe('Very Unhealthy');
    expect(usAqiCategory(301).label).toBe('Hazardous');
  });

  it('marks readings older than 3 hours as stale', () => {
    const observedAt = new Date('2026-12-10T10:00:00Z');
    expect(isStale({ observedAt }, new Date('2026-12-10T12:59:00Z'))).toBe(false);
    expect(isStale({ observedAt }, new Date('2026-12-10T13:01:00Z'))).toBe(true);
  });

  it('formats times in IST', () => {
    expect(formatIst(new Date('2026-12-10T10:30:00Z'))).toBe('10 Dec 2026, 16:00 IST');
  });

  it('maps failures to explicit error kinds', async () => {
    await expect(fetchDelhiAqi({ fetchImpl: async () => fakeResponse(429, {}) })).rejects.toMatchObject({ kind: 'quota' });
    await expect(fetchDelhiAqi({ fetchImpl: async () => fakeResponse(500, {}) })).rejects.toMatchObject({ kind: 'http' });
    await expect(fetchDelhiAqi({ fetchImpl: async () => fakeResponse(200, {}, true) })).rejects.toMatchObject({ kind: 'invalid' });
    await expect(fetchDelhiAqi({ fetchImpl: async () => fakeResponse(200, { nope: 1 }) })).rejects.toMatchObject({ kind: 'invalid' });
    await expect(
      fetchDelhiAqi({
        fetchImpl: async () => {
          throw new TypeError('Failed to fetch');
        },
      }),
    ).rejects.toMatchObject({ kind: 'network' });
  });

  it('caches a successful reading', async () => {
    let calls = 0;
    const fetchImpl = async () => {
      calls++;
      return fakeResponse(200, sample);
    };
    await fetchDelhiAqi({ fetchImpl });
    await fetchDelhiAqi({ fetchImpl });
    expect(calls).toBe(1);
  });
});
