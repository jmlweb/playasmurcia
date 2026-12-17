import { Link, useNavigate } from '@tanstack/react-router'
import { type CSSProperties, useMemo, useState } from 'react'

import type { CoastChartData } from '@/lib/coast-chart'
import type { CountedFlag } from '@/lib/coast-today'

import { useLocale } from '@/i18n/locale-context'
import { commonMessages } from '@/i18n/messages/common'
import { homeMessages } from '@/i18n/messages/home'
import { FlagMessages } from '@/lib/beach-status-labels'

type CoastChartProps = {
  chart: CoastChartData
  /** Municipality slug whose beaches stand out; the rest recede */
  activeMunicipality?: string
  /** Sea slug whose beaches stand out, set from the "Hoy en la costa" rows */
  activeSea?: string
  /** Today's flag per beach code; when present the dots take the flag colours */
  beachFlags?: Record<string, CountedFlag>
  onActiveMunicipalityChange: (slug: string | undefined) => void
}

type LabelPlacement = {
  /** Offset from the municipality's mean beach position, in drawing units */
  dx: number
  dy: number
  align: 'start' | 'middle' | 'end'
}

/**
 * Labels sit on the land side of their beaches, placed by eye: eight fixed
 * towns do not justify a collision solver. Unknown slugs fall back to "above".
 */
const LabelPlacements: Record<string, LabelPlacement> = {
  aguilas: { dx: 6, dy: -50, align: 'end' },
  lorca: { dx: -8, dy: -40, align: 'end' },
  mazarron: { dx: 0, dy: -50, align: 'middle' },
  cartagena: { dx: -30, dy: -52, align: 'end' },
  'la-union': { dx: 10, dy: -38, align: 'end' },
  'los-alcazares': { dx: -34, dy: 0, align: 'end' },
  'san-javier': { dx: -80, dy: -58, align: 'end' },
  'san-pedro-del-pinatar': { dx: -34, dy: -12, align: 'end' },
}
const DefaultPlacement: LabelPlacement = { dx: 0, dy: -44, align: 'middle' }

const alignClass = {
  start: 'items-start text-left',
  middle: '-translate-x-1/2 items-center text-center',
  end: '-translate-x-full items-end text-right',
} as const

const DOT_STAGGER_MS = 4

/** Same hues as the flag dots in the key above the chart, which doubles as the legend */
const FlagStrokes: Record<CountedFlag, string> = {
  VERDE: 'stroke-emerald-500',
  AMARILLA: 'stroke-yellow-400',
  ROJA: 'stroke-red-500',
  'PLAYA CERRADA': 'stroke-rose-900',
}

/**
 * The coast as a sea chart: one dot per beach at its real position, the towns
 * named on the land side, the two seas named on the water. Town names are the
 * links; dots add a name on hover and open the beach on click for pointer
 * users, and stay out of the accessibility tree because every beach is
 * reachable from the lists around the chart.
 */
export function CoastChart({
  chart,
  activeMunicipality,
  activeSea,
  beachFlags,
  onActiveMunicipalityChange,
}: CoastChartProps) {
  const navigate = useNavigate()
  const locale = useLocale()
  const messages = homeMessages[locale].chart
  const [hoveredBeach, setHoveredBeach] = useState<string>()
  const { width, height } = chart
  const left = (x: number) => `${(x / width) * 100}%`
  const top = (y: number) => `${(y / height) * 100}%`

  // West to east, so the entrance animation draws the coast like a pen stroke
  const drawOrder = useMemo(
    () =>
      new Map(
        [...chart.beaches]
          .sort((a, b) => a.x - b.x)
          .map((beach, index) => [beach.slug, index]),
      ),
    [chart.beaches],
  )
  const hovered = chart.beaches.find((beach) => beach.slug === hoveredBeach)
  const hoveredFlag = hovered && beachFlags?.[hovered.code]
  // With flags published, a beach without one goes grey so it does not read as a fifth flag
  const dotStroke = (code: string, isDimmed: boolean): string => {
    if (!beachFlags) return isDimmed ? 'stroke-ocean-200' : 'stroke-ocean-600'
    const flag = beachFlags[code]
    return `${flag ? FlagStrokes[flag] : 'stroke-gray-400'} ${isDimmed ? '[stroke-opacity:0.2]' : ''}`
  }
  const highlighted = hovered?.municipality ?? activeMunicipality

  return (
    <figure
      className="relative w-full select-none"
      style={{ aspectRatio: `${width} / ${height}` }}
    >
      <figcaption className="sr-only">
        {messages.caption(chart.beaches.length)}
        {beachFlags ? messages.flagsNote : ''}
      </figcaption>
      <svg
        aria-hidden="true"
        className="absolute inset-0 h-full w-full overflow-visible"
        viewBox={`0 0 ${width} ${height}`}
      >
        <g className="stroke-gray-200" strokeWidth={1}>
          {chart.meridians.map((line) => (
            <line
              key={`m${line.at}`}
              vectorEffect="non-scaling-stroke"
              x1={line.at}
              x2={line.at}
              y1={0}
              y2={height}
            />
          ))}
          {chart.parallels.map((line) => (
            <line
              key={`p${line.at}`}
              vectorEffect="non-scaling-stroke"
              x1={0}
              x2={width}
              y1={line.at}
              y2={line.at}
            />
          ))}
        </g>

        {/* Scale bar with end ticks, bottom-right in open sea */}
        <path
          className="stroke-gray-500"
          d={`M${width - chart.scaleBar.length} ${height - 14}v8h${chart.scaleBar.length}v-8`}
          fill="none"
          strokeWidth={1}
          vectorEffect="non-scaling-stroke"
        />

        {/* Zero-length round-capped strokes: dots that keep their pixel size at any chart width */}
        <g fill="none" strokeLinecap="round">
          {chart.beaches.map((beach) => {
            const isDimmed =
              highlighted === undefined
                ? activeSea !== undefined && beach.sea !== activeSea
                : beach.municipality !== highlighted
            const isHovered = beach.slug === hoveredBeach
            return (
              <path
                key={beach.slug}
                className={`coast-dot transition-[stroke,stroke-width] duration-200 ${
                  isHovered
                    ? 'stroke-ocean-900 [stroke-width:12px]'
                    : `[stroke-width:4px] sm:[stroke-width:7px] ${dotStroke(beach.code, isDimmed)}`
                }`}
                d={`M${beach.x} ${beach.y}h0`}
                style={
                  {
                    '--dot-delay': `${(drawOrder.get(beach.slug) ?? 0) * DOT_STAGGER_MS}ms`,
                  } as CSSProperties
                }
                vectorEffect="non-scaling-stroke"
              />
            )
          })}
          {/* Wider invisible strokes: a 7px dot is too small to aim at. Off on touch screens, where overlapping targets would open a neighbour */}
          {chart.beaches.map((beach) => (
            <path
              key={beach.slug}
              className="cursor-pointer pointer-coarse:pointer-events-none"
              d={`M${beach.x} ${beach.y}h0`}
              pointerEvents="stroke"
              stroke="transparent"
              strokeWidth={16}
              vectorEffect="non-scaling-stroke"
              onClick={() => {
                void navigate({
                  to: '/playas/$slug',
                  params: { slug: beach.slug },
                })
              }}
              onPointerEnter={(event) => {
                if (event.pointerType === 'mouse') setHoveredBeach(beach.slug)
              }}
              onPointerLeave={() => {
                setHoveredBeach(undefined)
              }}
            />
          ))}
        </g>
      </svg>

      {chart.parallels.map((line) => (
        <span
          key={line.label}
          aria-hidden="true"
          className="absolute right-0 -translate-y-full text-[10px] leading-4 text-gray-500 tabular-nums max-sm:hidden"
          style={{ top: top(line.at) }}
        >
          {line.label}
        </span>
      ))}
      {chart.meridians.map((line) => (
        <span
          key={line.label}
          aria-hidden="true"
          className="absolute top-0 pl-1 text-[10px] leading-4 text-gray-500 tabular-nums max-sm:hidden"
          style={{ left: left(line.at) }}
        >
          {line.label}
        </span>
      ))}
      <span
        aria-hidden="true"
        className="absolute right-0 bottom-4 text-[10px] leading-4 text-gray-500 tabular-nums"
      >
        {chart.scaleBar.label}
      </span>

      {chart.seas.map((sea) => (
        <span
          key={sea.name}
          aria-hidden="true"
          className={`pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 text-center text-[10px] leading-tight tracking-[0.1em] text-ocean-600 uppercase italic sm:text-xs sm:tracking-[0.2em] ${sea.isStacked ? 'w-min' : 'whitespace-nowrap'}`}
          style={{ left: left(sea.x), top: top(sea.y) }}
        >
          {sea.name}
        </span>
      ))}

      {chart.municipalities.map((label) => {
        const placement = LabelPlacements[label.slug] ?? DefaultPlacement
        const isActive = highlighted === label.slug
        return (
          <Link
            key={label.slug}
            className={`absolute flex -translate-y-1/2 flex-col rounded px-1 text-xs leading-tight font-semibold whitespace-nowrap transition-colors hover:text-ocean-600 focus-visible:ring-2 focus-visible:ring-ocean-500 focus-visible:outline-none sm:text-sm ${alignClass[placement.align]} ${isActive ? 'text-ocean-600' : 'text-gray-900'}`}
            params={{ slug: label.slug }}
            style={{
              left: left(label.x + placement.dx),
              top: top(label.y + placement.dy),
            }}
            to="/municipios/$slug"
            onBlur={() => {
              onActiveMunicipalityChange(undefined)
            }}
            onFocus={() => {
              onActiveMunicipalityChange(label.slug)
            }}
            onPointerEnter={() => {
              onActiveMunicipalityChange(label.slug)
            }}
            onPointerLeave={() => {
              onActiveMunicipalityChange(undefined)
            }}
          >
            {label.name}{' '}
            <span className="text-[11px] font-normal text-gray-600 tabular-nums max-sm:hidden">
              {commonMessages[locale].beachCount(label.beachCount)}
            </span>
          </Link>
        )
      })}

      {hovered ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-full bg-ocean-900 px-2.5 py-1 text-xs font-medium whitespace-nowrap text-white shadow-lg"
          style={{
            left: left(hovered.x),
            top: `calc(${top(hovered.y)} - 10px)`,
          }}
        >
          {hovered.name}
          {hoveredFlag ? ` · ${FlagMessages[locale][hoveredFlag]}` : ''}
        </span>
      ) : null}
    </figure>
  )
}
