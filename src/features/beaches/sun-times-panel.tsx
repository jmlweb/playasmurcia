import { useLocale, useMessages } from '@/i18n/locale-context'
import { weatherMessages } from '@/i18n/messages/weather'
import {
  formatMadridTime,
  getMadridDayUtcMidnight,
  getSunTimes,
} from '@/lib/sun-times'

type SunTimesPanelProps = {
  coordinates: [number, number]
  /** Derived from shoreBearing (puesta-sol tag): the summer sun sets over the water */
  sunsetOverWater?: boolean
  /** Timestamp to compute for; defaults to now (tests pass a fixed one) */
  now?: number
}

/**
 * Today's sunrise and sunset, computed from the coordinates: no upstream, so
 * it never goes silent like the live widgets can.
 */
export function SunTimesPanel({
  coordinates,
  sunsetOverWater = false,
  now,
}: SunTimesPanelProps) {
  const locale = useLocale()
  const messages = useMessages(weatherMessages).sun
  const [latitude, longitude] = coordinates
  const times = getSunTimes(latitude, longitude, getMadridDayUtcMidnight(now))
  if (!times) return null

  return (
    <section
      aria-labelledby="sun-times-heading"
      className="rounded-2xl bg-ocean-50 px-5 py-4"
    >
      <h2
        className="font-sans text-xs font-semibold tracking-wider text-gray-600 uppercase"
        id="sun-times-heading"
      >
        {messages.heading}
      </h2>
      <p className="mt-1 text-sm text-gray-900 tabular-nums">
        <span>{messages.sunrise(formatMadridTime(times.sunrise, locale))}</span>
        <span aria-hidden="true"> · </span>
        <span>{messages.sunset(formatMadridTime(times.sunset, locale))}</span>
      </p>
      {sunsetOverWater && (
        <p className="mt-1 text-sm text-gray-700">{messages.sunsetOverWater}</p>
      )}
    </section>
  )
}
