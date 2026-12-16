import type { ClimateStation } from '@/lib/climate-normals'
import type { MonthRow } from '@/lib/when-to-go'

import { formatOneDecimal, formatTemperatureRange } from '@/lib/climate-normals'
import {
  formatMonthName,
  formatSeaTemperature,
} from '@/lib/sea-temperature-normals'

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
  const [rainStation] = stations
  const sunStation = stations.find((station) => station.sunHours)
  const hasSunHours = rows.some((row) => row.sunHours !== undefined)

  return (
    // Seven columns do not fit a phone: the table scrolls and the month stays put
    <div
      aria-label="Clima, mar y socorrismo por meses"
      className="overflow-x-auto border-y border-gray-200 focus-visible:ring-2 focus-visible:ring-ocean-500 focus-visible:outline-none"
      role="region"
      tabIndex={0}
    >
      <table className="w-full min-w-176 border-collapse tabular-nums">
        <thead>
          <tr className="border-b border-gray-200">
            <th className={`sticky left-0 bg-sand-50 ${headClass}`} scope="col">
              Mes
            </th>
            {stations.map((station) => (
              <th key={station.id} className={headClass} scope="col">
                Máx. / mín. en {station.name}
              </th>
            ))}
            <th className={headClass} scope="col">
              Días de lluvia en {rainStation.name}
            </th>
            {hasSunHours && (
              <th className={headClass} scope="col">
                Horas de sol al día
                {sunStation ? ` en ${sunStation.name}` : ''}
              </th>
            )}
            <th className={headClass} scope="col">
              Agua del Mediterráneo
            </th>
            <th className={headClass} scope="col">
              Playas con socorrista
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
                {formatMonthName(row.month)}
              </th>
              {row.air.map(({ max, min }, index) => (
                <td key={stations[index].id} className={cellClass}>
                  {formatTemperatureRange(max, min)}
                </td>
              ))}
              <td className={cellClass}>{formatOneDecimal(row.rainDays)}</td>
              {hasSunHours && (
                <td className={cellClass}>
                  {row.sunHours === undefined
                    ? '—'
                    : formatOneDecimal(row.sunHours)}
                </td>
              )}
              <td className={cellClass}>
                {formatSeaTemperature(row.seaTemperature)}
              </td>
              <td className={cellClass}>{row.lifeguardedBeaches}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
