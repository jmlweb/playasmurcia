import type { Beach, Municipality } from '@/types/beach'

import { DEFAULT_LOCALE, type Locale, type Messages } from '@/i18n/locale'
import { CoastSeas } from '@/lib/coast-today'
import { beachToSlug, municipalityToSlug } from '@/lib/slugs'

/** Chart width in drawing units; the height follows from the coast's extent */
const CHART_WIDTH = 1000
const PADDING = { top: 40, right: 60, bottom: 70, left: 60 }
const KM_PER_DEGREE_LATITUDE = 111.32
const GRATICULE_STEP_DEGREES = 0.25
const SCALE_BAR_KM = 10

type ChartPosition = { x: number; y: number }

export type CoastChartBeach = ChartPosition & {
  slug: string
  /** Beach code, the key today's flags arrive by */
  code: string
  name: string
  /** Municipality slug, the key labels and cards highlight by */
  municipality: string
  /** Sea slug, the key the "Hoy en la costa" rows highlight by */
  sea: string
}

export type CoastChartLabel = ChartPosition & {
  slug: string
  name: string
  beachCount: number
}

export type CoastChartLine = {
  /** Position along the axis the line crosses, in drawing units */
  at: number
  label: string
}

export type CoastChartData = {
  width: number
  height: number
  beaches: CoastChartBeach[]
  municipalities: CoastChartLabel[]
  seas: (ChartPosition & { name: string; isStacked: boolean })[]
  meridians: CoastChartLine[]
  parallels: CoastChartLine[]
  scaleBar: { length: number; label: string }
}

/** Open-water points for the sea names: lagoon centre and off the south coast */
const SeaAnchors = [
  // The lagoon is narrower than its name on one line, so it takes two
  {
    name: { es: 'Mar Menor', en: 'Mar Menor' },
    lat: 37.735,
    lon: -0.785,
    isStacked: true,
  },
  {
    name: { es: 'Mar Mediterráneo', en: 'Mediterranean Sea' },
    lat: 37.47,
    lon: -1.08,
    isStacked: false,
  },
] as const

const WEST: Messages<string> = { es: 'O', en: 'W' }

const round = (value: number) => Math.round(value * 10) / 10

/** `37.5` → `37° 30′ N`; `-1.25` → `1° 15′ O` (oeste), `1° 15′ W` in English */
export function formatDegrees(
  value: number,
  axis: 'lat' | 'lon',
  locale: Locale = DEFAULT_LOCALE,
): string {
  const absolute = Math.abs(value)
  const degrees = Math.floor(absolute + 1e-9)
  const minutes = Math.round((absolute - degrees) * 60)
  const hemisphere =
    axis === 'lat' ? (value >= 0 ? 'N' : 'S') : value >= 0 ? 'E' : WEST[locale]
  return `${degrees}° ${String(minutes).padStart(2, '0')}′ ${hemisphere}`
}

function stepsBetween(min: number, max: number, step: number): number[] {
  const first = Math.ceil(min / step) * step
  const count = Math.max(0, Math.floor((max - first) / step) + 1)
  return Array.from({ length: count }, (_, index) => first + index * step)
}

/**
 * Lays the beaches out as a small sea chart: an equirectangular projection
 * narrowed by the cosine of the mean latitude, which is true to shape at this
 * extent (about 85 km by 50 km). Everything is plain data, so the route loader
 * can send it and the component only draws.
 */
export function buildCoastChart(
  beaches: readonly Beach[],
  municipalities: readonly Municipality[],
  locale: Locale = DEFAULT_LOCALE,
): CoastChartData | undefined {
  if (beaches.length === 0) return undefined

  const lats = beaches.map((beach) => beach.coordinates[0])
  const lons = beaches.map((beach) => beach.coordinates[1])
  const latMin = Math.min(...lats)
  const latMax = Math.max(...lats)
  const lonMin = Math.min(...lons)
  const lonMax = Math.max(...lons)
  const lonShrink = Math.cos((((latMin + latMax) / 2) * Math.PI) / 180)

  const innerWidth = CHART_WIDTH - PADDING.left - PADDING.right
  // Guards a single-point extent, which has no width to scale by
  const unitsPerDegree =
    innerWidth / Math.max((lonMax - lonMin) * lonShrink, 1e-6)
  const height = round(
    (latMax - latMin) * unitsPerDegree + PADDING.top + PADDING.bottom,
  )
  const toX = (lon: number) =>
    round(PADDING.left + (lon - lonMin) * lonShrink * unitsPerDegree)
  const toY = (lat: number) =>
    round(PADDING.top + (latMax - lat) * unitsPerDegree)

  const slugs = municipalities.map(municipalityToSlug)
  const points = beaches.map((beach) => ({
    slug: beachToSlug(beach),
    code: beach.code,
    name: beach.name,
    municipality: slugs[beach.municipality] ?? '',
    sea: CoastSeas.find(({ sea }) => sea === beach.sea)?.slug ?? '',
    x: toX(beach.coordinates[1]),
    y: toY(beach.coordinates[0]),
  }))

  const labels = municipalities.flatMap((municipality, index) => {
    const own = points.filter((point) => point.municipality === slugs[index])
    if (own.length === 0) return []
    const mean = (pick: (point: ChartPosition) => number) =>
      round(own.reduce((sum, point) => sum + pick(point), 0) / own.length)
    return [
      {
        slug: slugs[index] ?? '',
        name: municipality.name,
        beachCount: own.length,
        x: mean((point) => point.x),
        y: mean((point) => point.y),
      },
    ]
  })

  return {
    width: CHART_WIDTH,
    height,
    beaches: points,
    municipalities: labels,
    seas: SeaAnchors.map(({ name, lat, lon, isStacked }) => ({
      name: name[locale],
      isStacked,
      x: toX(lon),
      y: toY(lat),
    })),
    meridians: stepsBetween(lonMin, lonMax, GRATICULE_STEP_DEGREES).map(
      (lon) => ({ at: toX(lon), label: formatDegrees(lon, 'lon', locale) }),
    ),
    parallels: stepsBetween(latMin, latMax, GRATICULE_STEP_DEGREES).map(
      (lat) => ({ at: toY(lat), label: formatDegrees(lat, 'lat', locale) }),
    ),
    scaleBar: {
      length: round((SCALE_BAR_KM / KM_PER_DEGREE_LATITUDE) * unitsPerDegree),
      label: `${SCALE_BAR_KM} km`,
    },
  }
}
