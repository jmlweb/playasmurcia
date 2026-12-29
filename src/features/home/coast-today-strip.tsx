import { Link } from '@tanstack/react-router'

import type { WeatherIconType } from '@/components/ui/icons'
import type {
  CoastSeaSlug,
  CoastToday,
  CountedFlag,
  FlagCounts,
  SeaWeather,
} from '@/lib/coast-today'

import { WeatherGlyph } from '@/components/ui/icons'
import { FlagBadges, validWeatherIcons } from '@/features/beaches/card-pills'
import { useMessages } from '@/i18n/locale-context'
import { weatherMessages } from '@/i18n/messages/weather'
import { CoastSeaNameMessages, CoastSeas, formatRange } from '@/lib/coast-today'

type TodayMessages = (typeof weatherMessages)['es']['today']

const flagOrder: readonly CountedFlag[] = [
  'VERDE',
  'AMARILLA',
  'ROJA',
  'PLAYA CERRADA',
]

export function WeatherLine({ weather }: { weather: SeaWeather }) {
  const messages = useMessages(weatherMessages).today
  const { temp, wind, icon } = weather
  const rangeInWords = (min: number, max: number): string =>
    min === max ? String(min) : messages.rangeInWords(min, max)
  const windWords = wind
    ? messages.windInWords(rangeInWords(wind.min, wind.max))
    : ''

  return (
    <span className="flex min-h-6 flex-wrap items-center gap-x-3 gap-y-0.5 text-sm font-semibold text-gray-900 tabular-nums">
      <span className="sr-only">
        {`${messages.temperatureInWords(rangeInWords(temp.min, temp.max))}${windWords}`}
      </span>
      <span
        aria-hidden="true"
        className="flex items-center gap-1 whitespace-nowrap"
      >
        {icon && validWeatherIcons.has(icon) && (
          <WeatherGlyph
            className="h-4 w-4 shrink-0 text-ocean-600"
            type={icon as WeatherIconType}
          />
        )}
        {formatRange(temp)}°
      </span>
      {wind && (
        <span
          aria-hidden="true"
          className="flex items-center gap-1 font-medium whitespace-nowrap text-gray-700"
        >
          <WeatherGlyph
            className="h-4 w-4 shrink-0 text-ocean-600"
            type="wind"
          />
          {formatRange(wind)} km/h
        </span>
      )}
    </span>
  )
}

export function FlagLine({ flags }: { flags: FlagCounts }) {
  const flagCounts = useMessages(weatherMessages).today.flagCounts
  const shown = flagOrder.flatMap((flag) => {
    const count = flags[flag]
    return count ? [{ flag, count }] : []
  })

  return (
    <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[13px] text-gray-700 tabular-nums sm:gap-x-3 sm:text-sm">
      {shown.map(({ flag, count }) => (
        <span key={flag} className="flex items-center gap-1 sm:gap-1.5">
          <span
            aria-hidden="true"
            className={`h-2.5 w-2.5 rounded-full ${FlagBadges[flag]?.dot ?? ''}`}
          />
          {count} {flagCounts[flag][count === 1 ? 0 : 1]}
        </span>
      ))}
    </span>
  )
}

const sourceLine = (
  today: CoastToday | undefined,
  messages: TodayMessages,
): string | undefined => {
  const seas = Object.values(today?.seas ?? {})
  const flagged = seas
    .flatMap(({ flags }) => Object.values(flags ?? {}))
    .reduce((sum, count) => sum + count, 0)
  const parts = [
    ...(seas.some(({ weather }) => weather)
      ? ['Open-Meteo', ...(today?.weatherTime ? [today.weatherTime] : [])]
      : []),
    ...(seas.some(({ flags }) => flags)
      ? [
          '112',
          ...(today?.flagsTime ? [today.flagsTime] : []),
          messages.beachesWithData(flagged),
        ]
      : []),
  ]
  return parts.length > 0 ? parts.join(' · ') : undefined
}

type CoastTodayStripProps = {
  today: CoastToday | undefined
  isLoading: boolean
  expectsFlags: boolean
  beachCounts: Record<CoastSeaSlug, number>
  className?: string
  /** Reports the sea under the pointer or focus, so the chart can mark its beaches */
  onActiveSeaChange?: (slug: CoastSeaSlug | undefined) => void
}

export function CoastTodayStrip({
  today,
  isLoading,
  expectsFlags,
  beachCounts,
  className,
  onActiveSeaChange,
}: CoastTodayStripProps) {
  const messages = useMessages(weatherMessages).today
  const seaNames = useMessages(CoastSeaNameMessages)
  const sources = sourceLine(today, messages)
  // Neither Open-Meteo nor 112 answered: say so instead of inventing conditions
  const isUnavailable = !isLoading && sources === undefined

  return (
    <section
      aria-labelledby="coast-today-heading"
      className={className}
      id="hoy"
    >
      <h3
        className="overline-accent font-sans text-sm font-semibold tracking-wider text-ocean-600 uppercase"
        id="coast-today-heading"
      >
        {messages.coastHeading}
      </h3>
      <ul className="mt-2 grid border-b border-gray-200 sm:grid-cols-2 sm:gap-x-8">
        {CoastSeas.map(({ slug }) => {
          const sea = today?.seas[slug]
          return (
            <li key={slug} className="border-t border-gray-200">
              <Link
                className="group flex items-start justify-between gap-3 rounded-sm py-2.5 focus-visible:ring-2 focus-visible:ring-ocean-500 focus-visible:ring-offset-2 focus-visible:ring-offset-sand-50 focus-visible:outline-none sm:py-3"
                params={{ slug }}
                to="/colecciones/$slug"
                onBlur={() => onActiveSeaChange?.(undefined)}
                onFocus={() => onActiveSeaChange?.(slug)}
                onPointerEnter={() => onActiveSeaChange?.(slug)}
                onPointerLeave={() => onActiveSeaChange?.(undefined)}
              >
                <span className="block min-w-0">
                  <span className="flex flex-wrap items-baseline gap-x-2">
                    <span className="text-base font-semibold text-gray-900 transition-colors duration-150 group-hover:text-ocean-600">
                      {seaNames[slug]}
                    </span>
                    <span className="text-[13px] text-gray-600 tabular-nums">
                      {messages.beaches(beachCounts[slug])}
                    </span>
                  </span>
                  {sea?.weather && <WeatherLine weather={sea.weather} />}
                  {isLoading && (
                    <span
                      className={`block ${expectsFlags ? 'h-12' : 'h-6'}`}
                    />
                  )}
                  {sea?.flags && <FlagLine flags={sea.flags} />}
                </span>
                <svg
                  aria-hidden="true"
                  className="arrow-nudge mt-1 h-5 w-5 shrink-0 text-ocean-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    d="M17 8l4 4m0 0l-4 4m4-4H3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                  />
                </svg>
              </Link>
            </li>
          )
        })}
      </ul>
      {/* Constant live region: a role that appears with its text is often not announced */}
      <p
        className="mt-2 min-h-5 text-[13px] text-gray-600 tabular-nums"
        role="status"
      >
        {isUnavailable ? messages.unavailable : sources}
      </p>
    </section>
  )
}
