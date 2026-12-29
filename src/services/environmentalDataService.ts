import type { LatLng, LiveWeatherSnapshot } from '../types/commandCentre';

interface CacheEntry {
  snapshot: LiveWeatherSnapshot;
  storedAtMs: number;
}

const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes
const STALE_THRESHOLD_MS = 2 * 60 * 60 * 1000; // 2 hours
const REQUEST_TIMEOUT_MS = 8000;

const weatherCache = new Map<string, CacheEntry>();

const UNAVAILABLE_BY_OPEN_METEO = [
  'Deep Root-Zone Soil Moisture (requires local piezometer / satellite SAR feed)',
  'High-Resolution Slope & DEM Instability (requires terrain raster service)',
  'Vegetation Condition / NDVI (requires Sentinel-2 / MODIS pipeline)',
  'Confirmed Road Closures & Infrastructure Status (requires agency telemetry)',
];

function cacheKey(coords: LatLng): string {
  return `${coords[0].toFixed(3)},${coords[1].toFixed(3)}`;
}

export function createIdleLiveSnapshot(coords: LatLng): LiveWeatherSnapshot {
  return {
    status: 'idle',
    source: 'Open-Meteo Public Weather API',
    fetchedAt: null,
    observationTime: null,
    coordinates: coords,
    temperatureC: null,
    precipitationMm: null,
    relativeHumidityPct: null,
    windSpeedKmh: null,
    errorMessage: null,
    unavailableVariables: UNAVAILABLE_BY_OPEN_METEO,
  };
}

/**
 * Fetches live atmospheric observations from the public Open-Meteo endpoint.
 * Never fabricates fallback readings when the request fails or times out.
 */
export async function fetchOpenMeteoSnapshot(
  coords: LatLng,
  options?: { forceRefresh?: boolean }
): Promise<LiveWeatherSnapshot> {
  const key = cacheKey(coords);
  const now = Date.now();
  const cached = weatherCache.get(key);

  if (cached && !options?.forceRefresh && now - cached.storedAtMs < CACHE_TTL_MS) {
    return cached.snapshot;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const url =
      `https://api.open-meteo.com/v1/forecast` +
      `?latitude=${encodeURIComponent(coords[0].toFixed(4))}` +
      `&longitude=${encodeURIComponent(coords[1].toFixed(4))}` +
      `&current=temperature_2m,precipitation,relative_humidity_2m,wind_speed_10m` +
      `&timezone=UTC`;

    const response = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });

    if (!response.ok) {
      throw new Error(`Open-Meteo returned HTTP ${response.status}.`);
    }

    const payload = (await response.json()) as {
      current?: {
        time?: string;
        temperature_2m?: number;
        precipitation?: number;
        relative_humidity_2m?: number;
        wind_speed_10m?: number;
      };
    };

    const current = payload.current;
    if (!current || typeof current.time !== 'string') {
      throw new Error('Open-Meteo response did not include current observation data.');
    }

    const obsTimeMs = Date.parse(`${current.time}:00Z`);
    const isStale = Number.isFinite(obsTimeMs) && now - obsTimeMs > STALE_THRESHOLD_MS;

    const snapshot: LiveWeatherSnapshot = {
      status: isStale ? 'stale' : 'ready',
      source: 'Open-Meteo Public Weather API (open-meteo.com)',
      fetchedAt: new Date(now).toISOString(),
      observationTime: `${current.time} UTC`,
      coordinates: coords,
      temperatureC: typeof current.temperature_2m === 'number' ? current.temperature_2m : null,
      precipitationMm: typeof current.precipitation === 'number' ? current.precipitation : null,
      relativeHumidityPct:
        typeof current.relative_humidity_2m === 'number' ? current.relative_humidity_2m : null,
      windSpeedKmh: typeof current.wind_speed_10m === 'number' ? current.wind_speed_10m : null,
      errorMessage: null,
      unavailableVariables: UNAVAILABLE_BY_OPEN_METEO,
    };

    weatherCache.set(key, { snapshot, storedAtMs: now });
    return snapshot;
  } catch (err) {
    const message =
      err instanceof Error && err.name === 'AbortError'
        ? 'Live weather request timed out after 8 seconds. No live readings were fabricated.'
        : err instanceof Error
          ? `Unable to retrieve live observations: ${err.message} No live readings were fabricated.`
          : 'Unable to reach Open-Meteo API. No live readings were fabricated.';

    return {
      status: 'error',
      source: 'Open-Meteo Public Weather API (Unavailable)',
      fetchedAt: new Date(now).toISOString(),
      observationTime: null,
      coordinates: coords,
      temperatureC: null,
      precipitationMm: null,
      relativeHumidityPct: null,
      windSpeedKmh: null,
      errorMessage: message,
      unavailableVariables: UNAVAILABLE_BY_OPEN_METEO,
    };
  } finally {
    clearTimeout(timeout);
  }
}

export function clearLiveWeatherCache(): void {
  weatherCache.clear();
}
