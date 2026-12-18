import { useId } from 'react'

import type { FactComparisonRow } from '@/lib/municipality-facts'

type FactComparisonChartProps = {
  /** Names what the bars compare; read out as the list's label */
  label: string
  rows: FactComparisonRow[]
  currentIneCode: string
  format: (value: number) => string
  /** An average drawn as a marker across the bars */
  reference?: { label: string; value: number }
}

const toPercent = (value: number, max: number): string =>
  `${((value / max) * 100).toFixed(2)}%`

/**
 * Ranked horizontal bars, one per municipality, with the page's own
 * municipality highlighted. Every bar carries its name and figure as text,
 * so the chart reads without colour and needs no separate table.
 */
export function FactComparisonChart({
  label,
  rows,
  currentIneCode,
  format,
  reference,
}: FactComparisonChartProps) {
  const labelId = useId()
  // A single bar compares nothing
  if (rows.length < 2) return null
  const max = Math.max(...rows.map((row) => row.value), reference?.value ?? 0)
  if (max <= 0) return null

  return (
    <div className="mt-4">
      <p
        className="mb-2 text-xs font-medium tracking-wide text-gray-600 uppercase"
        id={labelId}
      >
        {label}
      </p>
      <ol aria-labelledby={labelId}>
        {rows.map((row) => {
          const isCurrent = row.ineCode === currentIneCode
          return (
            <li
              key={row.ineCode}
              aria-current={isCurrent ? 'true' : undefined}
              className="grid grid-cols-[minmax(0,9rem)_minmax(0,1fr)_auto] items-center gap-x-3"
            >
              <span
                className={`truncate py-1 text-[13px] ${
                  isCurrent ? 'font-semibold text-gray-900' : 'text-gray-600'
                }`}
              >
                {row.name}
              </span>
              <span aria-hidden="true" className="relative self-stretch">
                <span
                  className={`absolute top-1/2 left-0 h-2.5 -translate-y-1/2 rounded-r ${
                    isCurrent ? 'bg-ocean-600' : 'bg-ocean-200'
                  }`}
                  style={{ width: toPercent(row.value, max) }}
                />
                {reference && (
                  <span
                    className="absolute inset-y-0 w-px bg-gray-700"
                    style={{ left: toPercent(reference.value, max) }}
                  />
                )}
              </span>
              <span
                className={`min-w-[4.5rem] text-right text-[13px] tabular-nums ${
                  isCurrent ? 'font-semibold text-gray-900' : 'text-gray-600'
                }`}
              >
                {format(row.value)}
              </span>
            </li>
          )
        })}
      </ol>
      {reference && (
        <p className="mt-2 flex items-center gap-2 text-xs text-gray-600">
          <span aria-hidden="true" className="h-3 w-px bg-gray-700" />
          {reference.label}: {format(reference.value)}
        </p>
      )}
    </div>
  )
}
