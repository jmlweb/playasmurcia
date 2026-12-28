import type { CSSProperties } from 'react'

import type { ClimateStation } from '@/lib/climate-normals'
import type { MonthRow } from '@/lib/when-to-go'

import { useLocale, useMessages } from '@/i18n/locale-context'
import { planningMessages } from '@/i18n/messages/planning'
import { formatOneDecimal } from '@/lib/climate-normals'
import { required } from '@/lib/required'
import { formatMonth } from '@/lib/when-to-go'

type YearChartProps = {
  rows: MonthRow[]
  stations: ClimateStation[]
  /** Month indices drawn in the strong tone, 0 = January */
  bathingMonths: number[]
}

type Metric = {
  id: string
  label: string
  unit?: string
  pick: (row: MonthRow) => number
  format: (value: number) => string
}

const BAR_MAX_REM = 5

/**
 * The year as four small bar charts that share one month axis. Bars start at
 * zero, so their heights compare honestly; the exact figures are in the table.
 */
export function YearChart({ rows, stations, bathingMonths }: YearChartProps) {
  const reference = required(stations[0], 'climate station')
  const locale = useLocale()
  const { metrics: labels, yearChart } = useMessages(planningMessages)
  const oneDecimal = (value: number) => formatOneDecimal(value, locale)
  const metrics: Metric[] = [
    {
      id: 'aire',
      label: yearChart.maxAt(reference.name),
      unit: '°C',
      pick: (row) => required(row.air[0], 'air temperature').max,
      format: (value) => String(Math.round(value)),
    },
    {
      id: 'agua',
      label: labels.seaWater,
      unit: '°C',
      pick: (row) => row.seaTemperature,
      format: oneDecimal,
    },
    {
      id: 'lluvia',
      label: labels.rainDaysAt(reference.name),
      pick: (row) => row.rainDays,
      format: oneDecimal,
    },
    {
      id: 'socorrismo',
      label: labels.lifeguardedBeaches,
      pick: (row) => row.lifeguardedBeaches,
      format: String,
    },
  ]
  const bathing = new Set(bathingMonths)

  return (
    <div className="grid gap-x-12 gap-y-10 lg:grid-cols-2">
      {metrics.map(({ id, label, unit, pick, format }) => {
        // A measure at zero all year must not divide by zero
        const highest = Math.max(...rows.map(pick)) || 1
        return (
          <section key={id} aria-labelledby={`grafico-${id}`}>
            <h3
              className="text-base font-semibold text-gray-900"
              id={`grafico-${id}`}
            >
              {label}
              {unit && (
                <span className="font-normal text-gray-600"> ({unit})</span>
              )}
            </h3>
            <ol className="mt-3 grid grid-cols-12 border-b border-gray-300">
              {rows.map((row) => {
                const value = pick(row)
                const isBathing = bathing.has(row.month)
                const name = formatMonth(row.month, locale)
                return (
                  <li
                    key={row.month}
                    className={`flex h-28 flex-col items-center justify-end px-0.5 ${isBathing ? 'bg-ocean-50' : ''}`}
                  >
                    <span className="sr-only">{name}: </span>
                    <span className="mb-1 text-[0.6875rem] font-medium text-gray-900 tabular-nums sm:text-sm">
                      {format(value)}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`animate-bar-grow block w-full max-w-9 rounded-t-sm ${isBathing ? 'bg-ocean-600' : 'bg-ocean-300'}`}
                      style={
                        {
                          height: `${String((value / highest) * BAR_MAX_REM)}rem`,
                          // A month at zero still draws its place on the axis
                          minHeight: '2px',
                          '--bar-delay': `${String(row.month * 40)}ms`,
                        } as CSSProperties
                      }
                    />
                  </li>
                )
              })}
            </ol>
            <ol aria-hidden="true" className="grid grid-cols-12">
              {rows.map((row) => {
                const name = formatMonth(row.month, locale)
                return (
                  <li
                    key={row.month}
                    className={`pt-1 text-center text-xs uppercase ${bathing.has(row.month) ? 'font-semibold text-ocean-700' : 'text-gray-600'}`}
                  >
                    <span className="sm:hidden">{name.charAt(0)}</span>
                    <span className="hidden sm:inline">{name.slice(0, 3)}</span>
                  </li>
                )
              })}
            </ol>
          </section>
        )
      })}
    </div>
  )
}
