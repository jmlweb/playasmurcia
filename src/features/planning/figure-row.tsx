import type { ReactNode } from 'react'

export type Figure = {
  value: string
  label: string
  /** One short line under the label */
  detail?: ReactNode
}

type FigureRowProps = {
  figures: Figure[]
  /** `compact` sits beside other content; `display` is the slide's message */
  size?: 'display' | 'compact'
}

const valueClass = {
  display: 'text-4xl sm:text-5xl lg:text-6xl',
  compact: 'text-2xl sm:text-3xl',
} as const

/** A few numbers that carry the slide on their own. */
export function FigureRow({ figures, size = 'display' }: FigureRowProps) {
  return (
    <dl
      className={
        size === 'display'
          ? // Phones: the first figure leads and the other two share a row
            'grid grid-cols-[minmax(6rem,auto)_1fr] gap-x-6 gap-y-8 *:first:col-span-2 sm:grid-cols-3 sm:gap-x-10 sm:*:first:col-span-1'
          : 'grid grid-cols-3 gap-x-6'
      }
    >
      {figures.map(({ value, label, detail }) => (
        <div
          key={label}
          className="flex flex-col-reverse justify-end border-t border-gray-200 pt-3"
        >
          <dt className="mt-1 text-sm text-gray-600">
            {label}
            {detail && (
              <span className="mt-1 block text-sm text-gray-600">{detail}</span>
            )}
          </dt>
          <dd
            className={`font-semibold tracking-tight text-gray-900 tabular-nums ${valueClass[size]}`}
          >
            {value}
          </dd>
        </div>
      ))}
    </dl>
  )
}
