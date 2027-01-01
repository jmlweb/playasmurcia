import { edgeCacheGet, edgeCacheSet } from './edge-cache'

const BASE_URL = 'https://api.open-meteo.com/v1/forecast'
const CACHE_TTL_SECONDS = 60 * 60 // 1 hour
const CACHE_NS = 'open-meteo'

// ---------------------------------------------------------------------------
// WMO Weather Code mapping
// ---------------------------------------------------------------------------

// Spanish is the canonical form stored in the edge cache; weather-text.ts
// translates these at display time
export const WmoDescriptions: Record<
  number,
  { description: string; icon: string }
> = {
  0: { description: 'Despejado', icon: 'sunny' },
  1: { description: 'Poco nuboso', icon: 'partly-cloudy' },
  2: { description: 'Intervalos nubosos', icon: 'partly-cloudy' },
  3: { description: 'Cubierto', icon: 'cloudy' },
  45: { description: 'Niebla', icon: 'fog' },
  48: { description: 'Niebla con escarcha', icon: 'fog' },
  51: { description: 'Llovizna débil', icon: 'rain' },
  53: { description: 'Llovizna moderada', icon: 'rain' },
  55: { description: 'Llovizna intensa', icon: 'rain' },
  61: { description: 'Lluvia débil', icon: 'rain' },
  63: { description: 'Lluvia moderada', icon: 'rain' },
  65: { description: 'Lluvia fuerte', icon: 'rain' },
  71: { description: 'Nevada débil', icon: 'cloudy' },
  73: { description: 'Nevada moderada', icon: 'cloudy' },
  75: { description: 'Nevada fuerte', icon: 'cloudy' },
  80: { description: 'Chubascos débiles', icon: 'rain' },
  81: { description: 'Chubascos moderados', icon: 'rain' },
  82: { description: 'Chubascos fuertes', icon: 'rain' },
  95: { description: 'Tormenta', icon: 'storm' },
  96: { description: 'Tormenta con granizo', icon: 'storm' },
  99: { description: 'Tormenta fuerte con granizo', icon: 'storm' },
}

export const UNKNOWN_SKY_DESCRIPTION = 'Desconocido'

function wmoToDescription(code: number | null | undefined): string {
  return WmoDescriptions[code ?? NaN]?.description ?? UNKNOWN_SKY_DESCRIPTION
}

function wmoToIcon(code: number | null | undefined): string {
  return WmoDescriptions[code ?? NaN]?.icon ?? 'unknown'
}

// ---------------------------------------------------------------------------
// Wind direction from degrees
// ---------------------------------------------------------------------------

function degreesToDirection(deg: number): string {
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO']
  const index = Math.round(deg / 45) % 8
  return directions[index] ?? ''
}

// ---------------------------------------------------------------------------
// Public types (unified with WeatherWidget expectations)
// ---------------------------------------------------------------------------

export type OpenMeteoForecastDay = {
  fecha: number
  skyDescription: string
  skyIcon: string
  tMaxima: number
  tMinima: number
  windSpeed: number
  windDirection: string
  uvIndex: number
  /** Absent when the model gives none: a 0 would read as "no rain" */
  precipitationProbability?: number
}

export type OpenMeteoCurrent = {
  temp: number
  apparentTemp: number
  skyDescription: string
  skyIcon: string
  windSpeed: number
  windDirection: string
  uvIndex: number
}

export type OpenMeteoForecast = {
  days: OpenMeteoForecastDay[]
  /** Madrid local time of `current`; entries cached earlier lack it */
  observedAt?: string
  current?: OpenMeteoCurrent
}

export type MarineWeather = {
  /** Absent when the marine model has no temperature for the cell */
  currentTemp?: number
  // Optional: entries cached before waves were added lack them
  waveHeight?: number
  waveDirection?: string
  waveDirectionDegrees?: number
  wavePeriod?: number
  windWaveHeight?: number
  swellWaveHeight?: number
}

export type CardWeather = {
  temp: number
  icon: string
  // Optional: entries cached before wind was added lack them
  windSpeed?: number
  windDirection?: string
  // Local time of the upstream reading, e.g. 2026-07-14T11:15
  observedAt?: string
}

// ---------------------------------------------------------------------------
// API types
// ---------------------------------------------------------------------------

type OpenMeteoResponse = {
  current?: {
    time?: string
    temperature_2m: number | null
    apparent_temperature: number | null
    weather_code: number | null
    wind_speed_10m: number | null
    wind_direction_10m: number | null
    uv_index: number | null
  }
  daily?: {
    time?: string[]
    weather_code: (number | null)[]
    temperature_2m_max: (number | null)[]
    temperature_2m_min: (number | null)[]
    wind_speed_10m_max: (number | null)[]
    wind_direction_10m_dominant: (number | null)[]
    uv_index_max: (number | null)[]
    precipitation_probability_max: (number | null)[]
  }
}

// For the batch current weather endpoint
type MultiCurrentResponse = {
  latitude: number
  longitude: number
  current: {
    time: string
    temperature_2m: number
    weather_code: number
    wind_speed_10m: number
    wind_direction_10m: number
  }
}

// ---------------------------------------------------------------------------
// Fetch
// ---------------------------------------------------------------------------

// Open-Meteo sends "2026-10-27" as a Europe/Madrid calendar day. UTC midnight of
// that day is the representation aemet.ts and the widget share: it keeps the
// weekday stable for visitors in any timezone when read with the UTC getters.
// Returns undefined for anything that is not a real YYYY-MM-DD calendar day:
// a NaN or rolled-over date would miss the forecast-days lookup and render an
// undefined weekday in the widget.
export function parseOpenMeteoDate(dateStr: string): number | undefined {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateStr)
  if (!match) return undefined
  const [year = NaN, month = NaN, day = NaN] = match.slice(1).map(Number)
  const fecha = Date.UTC(year, month - 1, day)
  const date = new Date(fecha)
  const isSameDay =
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  return isSameDay ? fecha : undefined
}

// One missing reading drops the block: its readers show every field, and
// Math.round(null) is 0, which would pass for data
function mapForecastCurrent(
  current: NonNullable<OpenMeteoResponse['current']>,
): OpenMeteoCurrent | undefined {
  const {
    temperature_2m: temp,
    apparent_temperature: apparentTemp,
    wind_speed_10m: wind,
    wind_direction_10m: windDegrees,
    uv_index: uv,
  } = current
  if (
    temp == null ||
    apparentTemp == null ||
    wind == null ||
    windDegrees == null ||
    uv == null
  ) {
    return undefined
  }
  return {
    temp: Math.round(temp),
    apparentTemp: Math.round(apparentTemp),
    skyDescription: wmoToDescription(current.weather_code),
    skyIcon: wmoToIcon(current.weather_code),
    windSpeed: Math.round(wind),
    windDirection: degreesToDirection(windDegrees),
    uvIndex: Math.round(uv),
  }
}

export async function fetchOpenMeteoForecast(
  latitude: number,
  longitude: number,
): Promise<OpenMeteoForecast | null> {
  // Round coordinates to 2 decimals for cache key (nearby beaches share cache)
  const lat = Math.round(latitude * 100) / 100
  const lng = Math.round(longitude * 100) / 100
  const cacheKey = `${lat},${lng}`

  const cached = await edgeCacheGet<OpenMeteoForecast | null>(
    CACHE_NS,
    cacheKey,
  )
  if (cached !== undefined) return cached

  try {
    const params = new URLSearchParams({
      latitude: String(lat),
      longitude: String(lng),
      current:
        'temperature_2m,apparent_temperature,weather_code,wind_speed_10m,wind_direction_10m,uv_index',
      daily:
        'weather_code,temperature_2m_max,temperature_2m_min,wind_speed_10m_max,wind_direction_10m_dominant,uv_index_max,precipitation_probability_max',
      timezone: 'Europe/Madrid',
      forecast_days: '7',
    })

    const res = await fetch(`${BASE_URL}?${params}`)
    if (!res.ok) {
      await edgeCacheSet(CACHE_NS, cacheKey, null, CACHE_TTL_SECONDS)
      return null
    }

    const data = (await res.json()) as OpenMeteoResponse
    const { daily } = data

    if (!daily?.time?.length) {
      await edgeCacheSet(CACHE_NS, cacheKey, null, CACHE_TTL_SECONDS)
      return null
    }

    const forecast: OpenMeteoForecast = {
      days: daily.time.flatMap((dateStr, i) => {
        const fecha = parseOpenMeteoDate(dateStr)
        const max = daily.temperature_2m_max[i]
        const min = daily.temperature_2m_min[i]
        const wind = daily.wind_speed_10m_max[i]
        const windDegrees = daily.wind_direction_10m_dominant[i]
        const uv = daily.uv_index_max[i]
        // A null, or a series shorter than the dates, drops the day: a 0 would
        // pass for data
        if (
          fecha === undefined ||
          max == null ||
          min == null ||
          wind == null ||
          windDegrees == null ||
          uv == null
        ) {
          return []
        }
        return [
          {
            fecha,
            skyDescription: wmoToDescription(daily.weather_code[i]),
            skyIcon: wmoToIcon(daily.weather_code[i]),
            tMaxima: Math.round(max),
            tMinima: Math.round(min),
            windSpeed: Math.round(wind),
            windDirection: degreesToDirection(windDegrees),
            uvIndex: Math.round(uv),
            precipitationProbability:
              daily.precipitation_probability_max[i] ?? undefined,
          },
        ]
      }),
    }

    // Every date unusable: cache the miss like an empty daily block
    if (forecast.days.length === 0) {
      await edgeCacheSet(CACHE_NS, cacheKey, null, CACHE_TTL_SECONDS)
      return null
    }

    const current = data.current && mapForecastCurrent(data.current)
    if (current) {
      forecast.observedAt = data.current?.time
      forecast.current = current
    }

    await edgeCacheSet(CACHE_NS, cacheKey, forecast, CACHE_TTL_SECONDS)
    return forecast
  } catch {
    await edgeCacheSet(CACHE_NS, cacheKey, null, CACHE_TTL_SECONDS)
    return null
  }
}

// ---------------------------------------------------------------------------
// Batch current weather for cards
// ---------------------------------------------------------------------------

// v4: readings per rounded coordinate instead of one entry per set of codes
const CARD_CACHE_NS = 'open-meteo-card-v4'
const CARD_CACHE_TTL = 2 * 60 * 60 // 2 hours
// Cards are decorative: a slow upstream must not hold the whole page response
const CARD_FETCH_TIMEOUT_MS = 2000
const CARD_CHUNK_SIZE = 50

async function fetchCardWeatherChunk(
  coords: { lat: number; lng: number }[],
): Promise<MultiCurrentResponse[] | null> {
  try {
    const params = new URLSearchParams({
      latitude: coords.map((c) => c.lat).join(','),
      longitude: coords.map((c) => c.lng).join(','),
      current: 'temperature_2m,weather_code,wind_speed_10m,wind_direction_10m',
      timezone: 'Europe/Madrid',
      forecast_days: '1',
    })

    const res = await fetch(`${BASE_URL}?${params}`, {
      signal: AbortSignal.timeout(CARD_FETCH_TIMEOUT_MS),
    })
    if (!res.ok) return null

    // Multiple locations return an array, a single location returns an object
    const rawData = (await res.json()) as
      | MultiCurrentResponse
      | MultiCurrentResponse[]
    return Array.isArray(rawData) ? rawData : [rawData]
  } catch {
    // Silent failure — cards just won't show weather
    return null
  }
}

type RoundedCoordinate = { lat: number; lng: number }

function toCardWeather(current: MultiCurrentResponse['current']): CardWeather {
  return {
    temp: Math.round(current.temperature_2m),
    icon: wmoToIcon(current.weather_code),
    windSpeed: Math.round(current.wind_speed_10m),
    windDirection: degreesToDirection(current.wind_direction_10m),
    observedAt: current.time,
  }
}

// Upstream fetches only the coordinates missing from the cache, so the number
// of calls is bounded by the real coordinates, not by the code sets callers send
async function fetchMissingCardWeather(
  missing: RoundedCoordinate[],
): Promise<Map<string, CardWeather>> {
  const fetched = new Map<string, CardWeather>()

  // One GET URL per chunk keeps the query string well below URL-length limits
  const chunks: RoundedCoordinate[][] = []
  for (let i = 0; i < missing.length; i += CARD_CHUNK_SIZE) {
    chunks.push(missing.slice(i, i + CARD_CHUNK_SIZE))
  }

  const outcomes = await Promise.all(
    chunks.map((chunk) => fetchCardWeatherChunk(chunk)),
  )

  outcomes.forEach((responses, chunkIndex) => {
    chunks[chunkIndex]?.forEach((coord, i) => {
      const current = responses?.[i]?.current
      if (current) {
        fetched.set(`${coord.lat},${coord.lng}`, toCardWeather(current))
      }
    })
  })

  return fetched
}

type CardReading = { weather: CardWeather; fetchedAt: number }

// One shared record keyed by "lat,lng" instead of one cache entry per point:
// Workers cap Cache API calls per request (50 on the Free plan), and a full
// listing has about 150 coordinates. Coordinates come from the DB, so the
// record stays bounded by the real beaches
const CARD_READINGS_KEY = 'readings'

/**
 * Fetches current weather for multiple beaches in chunked API calls.
 * Returns a Map keyed by beach code with compact weather data (temp + icon).
 *
 * Caches each rounded coordinate — nearby beaches share one data point, and
 * overlapping code sets reuse what earlier requests fetched.
 */
export async function fetchBatchCardWeather(
  beaches: { code: string; coordinates: [number, number] }[],
  { ttlSeconds = CARD_CACHE_TTL }: { ttlSeconds?: number } = {},
): Promise<Map<string, CardWeather>> {
  const result = new Map<string, CardWeather>()
  if (beaches.length === 0) return result

  const codesByCoordinate = new Map<string, string[]>()
  const uniqueCoords: RoundedCoordinate[] = []

  for (const beach of beaches) {
    const lat = Math.round(beach.coordinates[0] * 100) / 100
    const lng = Math.round(beach.coordinates[1] * 100) / 100
    const key = `${lat},${lng}`
    const existing = codesByCoordinate.get(key)
    if (existing) {
      existing.push(beach.code)
    } else {
      codesByCoordinate.set(key, [beach.code])
      uniqueCoords.push({ lat, lng })
    }
  }

  const readings =
    (await edgeCacheGet<Record<string, CardReading>>(
      CARD_CACHE_NS,
      CARD_READINGS_KEY,
    )) ?? {}

  // Each caller applies its own TTL, so a fresher caller never gets a reading
  // older than it accepts
  const now = Date.now()
  const isFresh = (
    reading: CardReading | undefined,
    maxAgeSeconds: number,
  ): reading is CardReading =>
    reading !== undefined && now - reading.fetchedAt < maxAgeSeconds * 1000

  const weatherByCoordinate = new Map<string, CardWeather>()
  const missing: RoundedCoordinate[] = []
  for (const coord of uniqueCoords) {
    const coordinateKey = `${coord.lat},${coord.lng}`
    const reading = readings[coordinateKey]
    if (isFresh(reading, ttlSeconds)) {
      weatherByCoordinate.set(coordinateKey, reading.weather)
    } else {
      missing.push(coord)
    }
  }

  const fetched =
    missing.length > 0
      ? await fetchMissingCardWeather(missing)
      : new Map<string, CardWeather>()

  // Failed coordinates are not stored, so the next request retries them.
  // Concurrent writers may drop each other's readings: that only costs a refetch
  if (fetched.size > 0) {
    const recordTtl = Math.max(ttlSeconds, CARD_CACHE_TTL)
    const keptReadings = Object.entries(readings).filter(([, reading]) =>
      isFresh(reading, recordTtl),
    )
    const newReadings = Array.from(fetched, ([coordinateKey, weather]) => {
      weatherByCoordinate.set(coordinateKey, weather)
      return [coordinateKey, { weather, fetchedAt: now }] as const
    })
    await edgeCacheSet(
      CARD_CACHE_NS,
      CARD_READINGS_KEY,
      Object.fromEntries([...keptReadings, ...newReadings]),
      recordTtl,
    )
  }

  for (const [coordinateKey, weather] of weatherByCoordinate) {
    for (const code of codesByCoordinate.get(coordinateKey) ?? []) {
      result.set(code, weather)
    }
  }

  return result
}

// ---------------------------------------------------------------------------
// Marine weather (sea water temperature and waves)
// ---------------------------------------------------------------------------

const MARINE_BASE_URL = 'https://marine-api.open-meteo.com/v1/marine'
const MARINE_CACHE_NS = 'open-meteo-marine-v2'

type MarineResponse = {
  current?: {
    sea_surface_temperature?: number | null
    wave_height?: number | null
    wave_direction?: number | null
    wave_period?: number | null
    wind_wave_height?: number | null
    swell_wave_height?: number | null
  }
}

function roundMetres(value: number | null | undefined): number | undefined {
  if (value == null || !Number.isFinite(value)) return undefined
  return Math.round(value * 10) / 10
}

function mapMarineCurrent(
  current: NonNullable<MarineResponse['current']>,
): MarineWeather {
  // Math.round(null) is 0, which would read as 0 °C and block the AEMET
  // fallback, so a missing temperature must stay undefined
  const rawTemp = current.sea_surface_temperature
  const currentTemp =
    rawTemp != null && Number.isFinite(rawTemp)
      ? Math.round(rawTemp)
      : undefined
  const waveHeight = roundMetres(current.wave_height)
  const windWaveHeight = roundMetres(current.wind_wave_height)
  const swellWaveHeight = roundMetres(current.swell_wave_height)
  const wavePeriod =
    current.wave_period != null && Number.isFinite(current.wave_period)
      ? Math.round(current.wave_period)
      : undefined
  const rawWaveDirection = current.wave_direction
  const waveDirectionDegrees =
    rawWaveDirection != null && Number.isFinite(rawWaveDirection)
      ? Math.round(rawWaveDirection)
      : undefined
  const waveDirection =
    waveDirectionDegrees !== undefined
      ? degreesToDirection(waveDirectionDegrees)
      : undefined

  return {
    ...(currentTemp !== undefined && { currentTemp }),
    ...(waveHeight !== undefined && { waveHeight }),
    ...(waveDirection !== undefined && { waveDirection }),
    ...(waveDirectionDegrees !== undefined && { waveDirectionDegrees }),
    ...(wavePeriod !== undefined && { wavePeriod }),
    ...(windWaveHeight !== undefined && { windWaveHeight }),
    ...(swellWaveHeight !== undefined && { swellWaveHeight }),
  }
}

export async function fetchMarineWeather(
  latitude: number,
  longitude: number,
): Promise<MarineWeather | null> {
  const lat = Math.round(latitude * 100) / 100
  const lng = Math.round(longitude * 100) / 100
  const cacheKey = `${lat},${lng}`

  const cached = await edgeCacheGet<MarineWeather | null>(
    MARINE_CACHE_NS,
    cacheKey,
  )
  if (cached !== undefined) return cached

  try {
    const params = new URLSearchParams({
      latitude: String(lat),
      longitude: String(lng),
      current:
        'sea_surface_temperature,wave_height,wave_direction,wave_period,wind_wave_height,swell_wave_height',
      timezone: 'Europe/Madrid',
      forecast_days: '1',
    })

    const res = await fetch(`${MARINE_BASE_URL}?${params}`)
    if (!res.ok) {
      await edgeCacheSet(MARINE_CACHE_NS, cacheKey, null, CACHE_TTL_SECONDS)
      return null
    }

    const data = (await res.json()) as MarineResponse
    if (!data.current) {
      await edgeCacheSet(MARINE_CACHE_NS, cacheKey, null, CACHE_TTL_SECONDS)
      return null
    }

    const result = mapMarineCurrent(data.current)

    await edgeCacheSet(MARINE_CACHE_NS, cacheKey, result, CACHE_TTL_SECONDS)
    return result
  } catch {
    await edgeCacheSet(MARINE_CACHE_NS, cacheKey, null, CACHE_TTL_SECONDS)
    return null
  }
}
