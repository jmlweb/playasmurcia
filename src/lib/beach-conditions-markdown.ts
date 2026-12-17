import type { BeachStatus112 } from '@/lib/beach-status-112'
import type {
  BeachForecast,
  ForecastDay,
  ForecastWaves,
} from '@/lib/forecast-days'
import type { WaveExposure } from '@/lib/wave-exposure'

import { DEFAULT_LOCALE, type Locale, type Messages } from '@/i18n/locale'
import { delocalizePath } from '@/i18n/paths'
import { formatCompassDirection } from '@/lib/beach-facts'
import {
  FlagMessages,
  OffSeasonFlagNoteMessages,
  SeaStateMessages,
} from '@/lib/beach-status-labels'
import { ForecastSourceMessages } from '@/lib/forecast-days'
import {
  formatWaveHeight,
  getWaveLevel,
  WaveLevelMessages,
} from '@/lib/wave-level'
import {
  translateSkyDescription,
  translateWavesDescription,
} from '@/lib/weather-text'

// Matched on the internal route path, so the English URL (/en/beaches/…) counts
const BEACH_PATH = /^\/playas\/([^/]+)\/?$/
// The 112 feed is parsed from raw XML and its stamp is printed verbatim
const FEED_STAMP = /^[\d/:. -]+$/

type BeachConditionsInput = {
  checkedAt: Date
  forecast?: BeachForecast | null
  status?: BeachStatus112 | null
}

type ConditionsMessages = {
  heading: string
  notAvailable: string
  flagSource: string
  flag: (flag: string, seaState: string, source: string) => string
  wavesLabel: string
  /** Leading space included: it follows the height or the label */
  fromDirection: (direction: string) => string
  waveExposure: Record<WaveExposure, string>
  dayMax: (temp: number) => string
  dayMin: (temp: number) => string
  dayRain: (probability: number) => string
  dayWaves: (description: string) => string
  sky: (description: string) => string
  temperature: (temp: number, apparentTemp: number) => string
  wind: (speed: number, direction: string) => string
  uvIndex: (uvIndex: number) => string
  water: (temp: number) => string
  observed: (time: string) => string
  checked: (date: string, time: string) => string
  forecastHeading: (source: string) => string
}

const ConditionsText: Messages<ConditionsMessages> = {
  es: {
    heading: '## Condiciones recientes',
    notAvailable: 'No disponibles en este momento.',
    flagSource: '112 Región de Murcia',
    flag: (flag, seaState, source) =>
      `- **Bandera**: ${flag}, ${seaState} (${source})`,
    wavesLabel: '- **Oleaje**: ',
    fromDirection: (direction) => ` del ${direction}`,
    waveExposure: {
      expuesta: 'llega de frente a la playa',
      resguardada: 'no llega de frente a la playa',
    },
    dayMax: (temp) => `máxima ${temp} °C`,
    dayMin: (temp) => `mínima ${temp} °C`,
    dayRain: (probability) => `lluvia ${probability} %`,
    dayWaves: (description) => `oleaje ${description}`,
    sky: (description) => `- **Cielo**: ${description}`,
    temperature: (temp, apparentTemp) =>
      `- **Temperatura**: ${temp} °C, sensación ${apparentTemp} °C`,
    wind: (speed, direction) => `- **Viento**: ${speed} km/h del ${direction}`,
    uvIndex: (uvIndex) => `- **Índice UV**: ${uvIndex}`,
    water: (temp) => `- **Agua**: ${temp} °C`,
    observed: (time) => ` Datos de las ${time}, hora de Madrid.`,
    checked: (date, time) => `Consultadas el ${date} a las ${time} UTC.`,
    forecastHeading: (source) => `### Previsión (${source})`,
  },
  en: {
    heading: '## Recent conditions',
    notAvailable: 'Not available right now.',
    flagSource: '112 Región de Murcia',
    flag: (flag, seaState, source) =>
      `- **Flag**: ${flag}, ${seaState} (${source})`,
    wavesLabel: '- **Waves**: ',
    fromDirection: (direction) => ` from the ${direction}`,
    waveExposure: {
      expuesta: 'coming straight onto the beach',
      resguardada: 'not coming straight onto the beach',
    },
    dayMax: (temp) => `high ${temp} °C`,
    dayMin: (temp) => `low ${temp} °C`,
    dayRain: (probability) => `rain ${probability}%`,
    dayWaves: (description) => `${description} waves`,
    sky: (description) => `- **Sky**: ${description}`,
    temperature: (temp, apparentTemp) =>
      `- **Temperature**: ${temp} °C, feels like ${apparentTemp} °C`,
    wind: (speed, direction) =>
      `- **Wind**: ${speed} km/h from the ${direction}`,
    uvIndex: (uvIndex) => `- **UV index**: ${uvIndex}`,
    water: (temp) => `- **Water**: ${temp} °C`,
    observed: (time) => ` Data from ${time}, Madrid time.`,
    checked: (date, time) => `Checked on ${date} at ${time} UTC.`,
    forecastHeading: (source) => `### Forecast (${source})`,
  },
}

const formatDate = (date: Date): string => date.toISOString().slice(0, 10)

const formatFlagLine = (status: BeachStatus112, locale: Locale): string => {
  const text = ConditionsText[locale]
  const stamp = `${status.date} ${status.time}`
  const source = FEED_STAMP.test(stamp)
    ? `${stamp}, ${text.flagSource}`
    : text.flagSource
  return text.flag(
    FlagMessages[locale][status.flag],
    SeaStateMessages[locale][status.seaState].toLowerCase(),
    source,
  )
}

const formatWaves = (
  { height, direction, exposure }: ForecastWaves,
  locale: Locale,
): string => {
  const text = ConditionsText[locale]
  return [
    `${text.wavesLabel}${height === undefined ? '' : `${formatWaveHeight(height, locale)} m (${WaveLevelMessages[locale][getWaveLevel(height)]})`}`,
    direction
      ? text.fromDirection(
          formatCompassDirection(direction, locale).toLowerCase(),
        )
      : '',
    exposure ? `, ${text.waveExposure[exposure]}` : '',
  ].join('')
}

const formatDay = (day: ForecastDay, locale: Locale): string => {
  const text = ConditionsText[locale]
  const parts = [
    translateSkyDescription(day.skyDescription, locale),
    day.tMaxima === undefined ? '' : text.dayMax(day.tMaxima),
    day.tMinima === undefined ? '' : text.dayMin(day.tMinima),
    day.precipitationProbability === undefined
      ? ''
      : text.dayRain(day.precipitationProbability),
    day.wavesDescription
      ? text.dayWaves(
          translateWavesDescription(day.wavesDescription, locale).toLowerCase(),
        )
      : '',
  ].filter(Boolean)
  return `- **${formatDate(new Date(day.fecha))}**: ${parts.join(', ')}`
}

/** Pure so the output can be tested without any network or database. */
export function formatBeachConditions(
  { checkedAt, forecast, status }: BeachConditionsInput,
  locale: Locale = DEFAULT_LOCALE,
): string {
  const text = ConditionsText[locale]
  const current = forecast?.current
  const facts = [
    ...(current
      ? [
          text.sky(translateSkyDescription(current.skyDescription, locale)),
          text.temperature(current.temp, current.apparentTemp),
          text.wind(
            current.windSpeed,
            formatCompassDirection(current.windDirection, locale).toLowerCase(),
          ),
          text.uvIndex(current.uvIndex),
        ]
      : []),
    ...(forecast?.waterTemp == null ? [] : [text.water(forecast.waterTemp)]),
    ...(forecast?.waves ? [formatWaves(forecast.waves, locale)] : []),
    ...(status && !status.isOffSeason ? [formatFlagLine(status, locale)] : []),
  ]
  const days = (forecast?.days ?? []).map((day) => formatDay(day, locale))
  const observed = forecast?.observedAt
    ? text.observed(forecast.observedAt.slice(11, 16))
    : ''

  const sections = [
    text.heading,
    `${text.checked(formatDate(checkedAt), checkedAt.toISOString().slice(11, 16))}${observed}`,
    ...(facts.length > 0 ? [facts.join('\n')] : []),
    ...(status?.isOffSeason ? [OffSeasonFlagNoteMessages[locale]] : []),
    ...(forecast && days.length > 0
      ? [
          `${text.forecastHeading(ForecastSourceMessages[locale][forecast.source])}\n\n${days.join('\n')}`,
        ]
      : []),
  ]
  return facts.length === 0 && days.length === 0 && !status
    ? `${text.heading}\n\n${text.notAvailable}`
    : sections.join('\n\n')
}

const settled = <T>(result: PromiseSettledResult<T>): T | undefined =>
  result.status === 'fulfilled' ? result.value : undefined

const safeDecode = (slug: string): string | undefined => {
  try {
    return decodeURIComponent(slug)
  } catch {
    return undefined
  }
}

async function getBeachConditionsMarkdown(
  slug: string,
  checkedAt: Date,
  locale: Locale,
): Promise<{ markdown: string; isComplete: boolean } | undefined> {
  const [
    { getBeachBySlug, getMunicipality },
    { fetchBeachForecast, withTimeout },
    { getBeachStatus },
  ] = await Promise.all([
    import('@/lib/db-data/beach-queries'),
    import('@/lib/beach-forecast'),
    import('@/lib/beach-status-112'),
  ])
  const beach = await getBeachBySlug(slug)
  if (!beach) return undefined
  const municipality = await getMunicipality(beach.municipality)

  const [forecast, status] = await Promise.allSettled([
    fetchBeachForecast(beach),
    withTimeout(getBeachStatus(beach.name, municipality.name)),
  ])
  return {
    markdown: formatBeachConditions(
      {
        checkedAt,
        forecast: settled(forecast),
        status: settled(status),
      },
      locale,
    ),
    // A beach with no flag today still fulfils; only a failed source is a gap.
    // `current` comes from Open-Meteo alone, so its absence is that outage
    isComplete:
      settled(forecast)?.current != null && status.status === 'fulfilled',
  }
}

// Conditions lead the page body: they are what an agent is usually asked about
const insertConditions = (markdown: string, conditions: string): string => {
  const firstSection = markdown.indexOf('\n## ')
  return firstSection === -1
    ? `${markdown.trimEnd()}\n\n${conditions}\n`
    : `${markdown.slice(0, firstSection).trimEnd()}\n\n${conditions}\n${markdown.slice(firstSection)}`
}

/**
 * Live data reaches people through client-side widgets, which never run for a
 * markdown request, so a beach page appends the same facts on the way out.
 */
export async function withBeachConditions(
  response: Response,
  pageUrl: string,
): Promise<Response> {
  // The page URL is the public one, so it also says which language to write
  const { locale, path } = delocalizePath(new URL(pageUrl).pathname)
  const rawSlug = BEACH_PATH.exec(path)?.[1]
  const slug = rawSlug ? safeDecode(rawSlug) : undefined
  if (!slug || response.status !== 200) return response
  const isMarkdown = (response.headers.get('content-type') ?? '').includes(
    'text/markdown',
  )
  if (!isMarkdown) return response

  const conditions = await getBeachConditionsMarkdown(
    slug,
    new Date(),
    locale,
  ).catch(() => undefined)
  if (!conditions) return response

  const headers = new Headers(response.headers)
  // A short outage, even of one source, must not be served from the edge for
  // the whole TTL
  if (!conditions.isComplete) headers.set('Cache-Control', 'no-store')
  const markdown = await response.text()
  return new Response(insertConditions(markdown, conditions.markdown), {
    status: response.status,
    statusText: response.statusText,
    headers,
  })
}
