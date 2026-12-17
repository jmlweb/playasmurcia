import type { SeaTemperatureNormals } from '@/lib/sea-temperature-normals'

import { useLocale } from '@/i18n/locale-context'
import { collectionMessages } from '@/i18n/messages/collections'
import {
  formatMonthName,
  formatSeaTemperature,
} from '@/lib/sea-temperature-normals'

type SeaTemperatureNormalsCardProps = {
  normals: SeaTemperatureNormals
}

/** What the water is usually like each month: a long-term mean, not today's reading. */
export function SeaTemperatureNormalsCard({
  normals,
}: SeaTemperatureNormalsCardProps) {
  const locale = useLocale()
  const messages = collectionMessages[locale].seaTemperature

  return (
    <section
      aria-labelledby="temperatura-del-mar"
      className="border-t border-gray-200 pt-12"
    >
      <h2
        className="mb-2 text-2xl font-normal tracking-tight text-gray-900"
        id="temperatura-del-mar"
      >
        {messages.heading}
      </h2>
      <p className="mb-6 max-w-3xl text-sm text-gray-600">
        {messages.intro(normals.period.from, normals.period.to)}
      </p>
      <dl className="grid grid-cols-3 gap-x-6 gap-y-4 sm:grid-cols-4 lg:grid-cols-6">
        {normals.months.map((celsius, monthIndex) => (
          <div
            key={formatMonthName(monthIndex, locale)}
            className="border-t border-gray-200 pt-2"
          >
            <dt className="text-sm text-gray-600 capitalize">
              {formatMonthName(monthIndex, locale)}
            </dt>
            <dd className="mt-0.5 font-medium text-gray-900 tabular-nums">
              {formatSeaTemperature(celsius, locale)}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 max-w-3xl text-xs text-gray-600">
        {messages.note}
        <a
          className="underline decoration-gray-400 underline-offset-2 hover:text-ocean-700 focus-visible:ring-2 focus-visible:ring-ocean-500 focus-visible:outline-none"
          href={normals.sourceUrl}
          rel="noopener noreferrer"
          target="_blank"
        >
          {normals.source}
        </a>
        .
      </p>
    </section>
  )
}
