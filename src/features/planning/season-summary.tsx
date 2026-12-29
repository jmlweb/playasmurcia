import type { Range, SeasonSummary } from '@/lib/when-to-go'

import { Disclosure } from '@/features/planning/disclosure'
import { useLocale, useMessages } from '@/i18n/locale-context'
import { planningMessages } from '@/i18n/messages/planning'
import { formatOneDecimal, formatWholeNumber } from '@/lib/climate-normals'

type SeasonSummaryBlockProps = {
  summary: SeasonSummary
  /** Hand-written reading of the figures */
  verdict: string
}

export function SeasonSummaryBlock({
  summary,
  verdict,
}: SeasonSummaryBlockProps) {
  const { season } = summary
  const locale = useLocale()
  const { metrics, seasonSummary: text } = useMessages(planningMessages)

  const whole = ({ low, high }: Range, unit: string): string => {
    const from = formatWholeNumber(low, locale)
    const to = formatWholeNumber(high, locale)
    return from === to ? `${from} ${unit}` : `${text.range(from, to)} ${unit}`
  }
  const decimal = ({ low, high }: Range): string =>
    low === high
      ? formatOneDecimal(low, locale)
      : text.range(
          formatOneDecimal(low, locale),
          formatOneDecimal(high, locale),
        )

  const headline = [
    { label: text.highs, value: whole(summary.maxTemperature, '°C') },
    { label: text.water, value: whole(summary.seaTemperature, '°C') },
    {
      label: metrics.lifeguardedBeaches,
      value:
        summary.lifeguardedBeaches === 0
          ? text.none
          : text.upTo(summary.lifeguardedBeaches),
    },
  ]
  const rest = [
    { label: text.lows, value: whole(summary.minTemperature, '°C') },
    { label: text.rainDaysPerMonth, value: decimal(summary.rainDays) },
    ...(summary.sunHours
      ? [{ label: metrics.sunHoursPerDay, value: decimal(summary.sunHours) }]
      : []),
  ]

  return (
    <section
      aria-labelledby={`estacion-${season.id}`}
      className="flex h-full flex-col border-t border-gray-300 pt-5"
    >
      <h3
        className="text-xl font-semibold text-gray-900"
        id={`estacion-${season.id}`}
      >
        {season.name}
      </h3>
      <p className="text-sm text-gray-600 first-letter:uppercase">
        {season.monthsLabel}
      </p>
      <p className="mt-3 text-base text-pretty text-gray-800">{verdict}</p>
      <dl className="mt-auto grid grid-cols-3 gap-x-4 pt-5 sm:block sm:space-y-3">
        {headline.map(({ label, value }) => (
          <div key={label} className="flex flex-col-reverse justify-end">
            <dt className="text-sm text-gray-600">{label}</dt>
            <dd className="text-lg font-semibold tracking-tight text-gray-900 tabular-nums sm:text-2xl">
              {value}
            </dd>
          </div>
        ))}
      </dl>
      <Disclosure className="mt-3" summary={text.moreFigures}>
        <dl className="space-y-2">
          {rest.map(({ label, value }) => (
            <div key={label} className="flex justify-between gap-4 text-sm">
              <dt className="text-gray-600">{label}</dt>
              <dd className="font-medium text-gray-900 tabular-nums">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </Disclosure>
    </section>
  )
}
