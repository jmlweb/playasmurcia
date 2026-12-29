import { useMemo } from 'react'

import type { WeatherIconType } from '@/components/ui/icons'
import type { BeachFlag } from '@/lib/beach-status-112'
import type { CardWeather } from '@/lib/open-meteo'

import { WeatherIcon } from '@/components/ui/icons'
import { useLocale, useMessages } from '@/i18n/locale-context'
import { weatherMessages } from '@/i18n/messages/weather'
import { formatCompassDirection } from '@/lib/beach-facts'
import { FlagMessages } from '@/lib/beach-status-labels'
import { formatWaveHeight } from '@/lib/wave-level'

import { FlagBadges, validWeatherIcons } from './card-pills'
import { useBeachWaveHeight } from './use-beach-waves'
import { useCardFlags } from './use-card-flags'
import { useCardWeather } from './use-card-weather'

type BeachConditionsProps = {
  beachCode: string
  /** False for the Mar Menor: the lagoon is not exposed to open-sea waves */
  hasOpenSeaWaves: boolean
}

export function BeachConditions({
  beachCode,
  hasOpenSeaWaves,
}: BeachConditionsProps) {
  const locale = useLocale()
  const messages = useMessages(weatherMessages).now
  const beaches = useMemo(() => [{ code: beachCode }], [beachCode])
  const weather: CardWeather | undefined = useCardWeather(beaches)[beachCode]
  const flag: BeachFlag | undefined = useCardFlags(beaches)[beachCode]
  const waveHeight = useBeachWaveHeight(beachCode, hasOpenSeaWaves)

  // Closed and flagged beaches only: FlagBadges has no entry for "no flag"
  const flagBadge = flag ? FlagBadges[flag] : undefined
  const hasData =
    weather !== undefined || waveHeight !== undefined || flagBadge !== undefined

  return (
    // Height reserved so the hero does not jump when data arrives after mount.
    // The line sits at the bottom of it, so the spare room separates it from
    // the name and not from the tags below
    <div className="mt-3 flex min-h-13 flex-col justify-end sm:min-h-6">
      {hasData && (
        <ul
          aria-label={messages.label}
          className="flex min-h-6 flex-wrap items-center gap-x-4 gap-y-1 text-sm font-medium text-white tabular-nums"
        >
          {weather && (
            <li className="flex items-center gap-1.5">
              <WeatherIcon
                className="h-5 w-5 shrink-0"
                type={
                  validWeatherIcons.has(weather.icon)
                    ? (weather.icon as WeatherIconType)
                    : 'unknown'
                }
              />
              <span className="text-base font-semibold">{weather.temp}°</span>
            </li>
          )}
          {weather?.windSpeed !== undefined && weather.windDirection && (
            <li>
              {messages.wind(
                weather.windSpeed,
                formatCompassDirection(weather.windDirection, locale),
              )}
            </li>
          )}
          {waveHeight !== undefined && (
            <li>{messages.wavesToday(formatWaveHeight(waveHeight, locale))}</li>
          )}
          {flag && flagBadge && (
            <li className="flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className={`h-2.5 w-2.5 rounded-full ring-1 ring-white/60 ${flagBadge.dot}`}
              />
              {FlagMessages[locale][flag]}
            </li>
          )}
        </ul>
      )}
    </div>
  )
}
