import type { ClimateStation } from '@/lib/climate-normals'
import type { MonthRow } from '@/lib/when-to-go'

import { useLocale, useMessages } from '@/i18n/locale-context'
import { planningMessages } from '@/i18n/messages/planning'
import { formatOneDecimal, formatTemperatureRange } from '@/lib/climate-normals'
import { required } from '@/lib/required'
import { formatMonth } from '@/lib/when-to-go'

type MonthTableProps = {
  rows: MonthRow[]
  stations: ClimateStation[]
}

const headClass =
  'px-3 py-2 text-left align-bottom text-xs font-semibold tracking-wider text-gray-600 uppercase'
const cellClass = 'px-3 py-3 text-sm whitespace-nowrap text-gray-800'

/** One row per month: long-term means, not a forecast. */
export function MonthTable({ rows, stations }: MonthTableProps) {
  // Rain comes from the first station and sunshine from the first that
  // records it: the headers say which, so neither reads as coast-wide
  const rainStation = required(stations[0], 'climate station')
  const sunStation = stations.find((station) => station.sunHours)
  const hasSunHours = rows.some((row) => row.sunHours !== undefined)
  const locale = useLocale()
  const { metrics, monthTable } = useMessages(planningMessages)

  return (
    // Seven columns do not fit a phone: the table scrolls and the month stays put
    <div
      aria-label={monthTable.regionLabel}
      className="overflow-x-auto border-y border-gray-200 focus-visible:ring-2 focus-visible:ring-ocean-500 focus-visible:outline-none"
      role="region"
      tabIndex={0}
    >
      <table className="w-full min-w-176 border-collapse tabular-nums">
        <thead>
          <tr className="border-b border-gray-200">
            <th className={`sticky left-0 bg-sand-50 ${headClass}`} scope="col">
              {monthTable.month}
            </th>
            {stations.map((station) => (
              <th key={station.id} className={headClass} scope="col">
                {monthTable.maxMinAt(station.name)}
              </th>
            ))}
            <th className={headClass} scope="col">
              {metrics.rainDaysAt(rainStation.name)}
            </th>
            {hasSunHours && (
              <th className={headClass} scope="col">
                {monthTable.sunHoursAt(sunStation?.name)}
              </th>
            )}
            <th className={headClass} scope="col">
              {metrics.seaWater}
            </th>
            <th className={headClass} scope="col">
              {metrics.lifeguardedBeaches}
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {rows.map((row) => (
            <tr key={row.month}>
              <th
                className="sticky left-0 bg-sand-50 px-3 py-3 text-left text-sm font-medium text-gray-900 capitalize"
                scope="row"
              >
                {formatMonth(row.month, locale)}
              </th>
              {row.air.map(({ max, min }, index) => (
                <td
                  key={required(stations[index], 'climate station').id}
                  className={cellClass}
                >
                  {formatTemperatureRange(max, min, locale)}
                </td>
              ))}
              <td className={cellClass}>
                {formatOneDecimal(row.rainDays, locale)}
              </td>
              {hasSunHours && (
                <td className={cellClass}>
                  {row.sunHours === undefined
                    ? '—'
                    : formatOneDecimal(row.sunHours, locale)}
                </td>
              )}
              <td className={cellClass}>
                {/* One decimal, as `formatSeaTemperature` prints it in Spanish */}
                {`${formatOneDecimal(row.seaTemperature, locale)} °C`}
              </td>
              <td className={cellClass}>{row.lifeguardedBeaches}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
