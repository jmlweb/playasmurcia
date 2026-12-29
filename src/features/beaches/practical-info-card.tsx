import type { ReactNode } from 'react'

import type { LifeguardSeason } from '@/lib/lifeguard-season'
import type { WaterQuality, WaterQualitySource } from '@/types/beach'

import { INTL_LOCALE, type Locale } from '@/i18n/locale'
import { useLocale, useMessages } from '@/i18n/locale-context'
import { beachMessages } from '@/i18n/messages/beach'
import { formatBeachLength, formatUsualWaves } from '@/lib/beach-facts'
import {
  formatLifeguardPeriod,
  getLifeguardSeasonSource,
} from '@/lib/lifeguard-season'
import {
  AccessDifficultyStyleMessages,
  OccupancyStyleMessages,
  WaterQualityStyleMessages,
} from '@/lib/status-styles'

/** "Primavera, verano y otoño": season names are common nouns in both languages */
const sentenceList = (items: readonly string[], locale: Locale): string =>
  new Intl.ListFormat(INTL_LOCALE[locale], { type: 'conjunction' }).format(
    items.map((item, index) => (index === 0 ? item : item.toLowerCase())),
  )

const OccupancySteps = { low: 1, medium: 2, high: 3 } as const

function WaterQualityCitation({ source }: { source: WaterQualitySource }) {
  const { practical: messages } = useMessages(beachMessages)
  const sourceLabel = messages.waterQualitySource
  return (
    <p className="mt-1 text-sm font-normal text-gray-600">
      {messages.waterQualityCitation(source.season)}{' '}
      {source.profileUrl ? (
        <a
          className="rounded text-ocean-600 underline underline-offset-2 hover:text-ocean-700 focus-visible:ring-2 focus-visible:ring-ocean-500 focus-visible:outline-none"
          href={source.profileUrl}
          rel="noopener noreferrer"
          target="_blank"
        >
          {sourceLabel}
        </a>
      ) : (
        sourceLabel
      )}
    </p>
  )
}

function LifeguardSchedule({ season }: { season: LifeguardSeason }) {
  const locale = useLocale()
  const { practical: messages, source } = useMessages(beachMessages)
  const lifeguardSeasonSource = getLifeguardSeasonSource(locale)
  return (
    <>
      <ul className="space-y-0.5">
        {season.periods.map((period) => (
          <li key={period.dates}>{formatLifeguardPeriod(period, locale)}</li>
        ))}
      </ul>
      <p className="mt-1 text-sm font-normal text-gray-600">
        {source}{' '}
        <a
          className="rounded text-ocean-600 underline underline-offset-2 hover:text-ocean-700 focus-visible:ring-2 focus-visible:ring-ocean-500 focus-visible:outline-none"
          href={lifeguardSeasonSource.url}
          rel="noopener noreferrer"
          target="_blank"
        >
          {lifeguardSeasonSource.label}
        </a>
        {messages.lifeguardNote}
      </p>
    </>
  )
}

// Ocean tones instead of red: high occupancy is a fact, not a warning.
function OccupancyMeter({ level }: { level: 'low' | 'medium' | 'high' }) {
  const filled = OccupancySteps[level]
  const locale = useLocale()
  return (
    <span className="flex items-center gap-2">
      <span aria-hidden="true" className="flex gap-1">
        {[1, 2, 3].map((step) => (
          <span
            key={step}
            className={`h-2.5 w-2.5 rounded-full ${step <= filled ? 'bg-ocean-500' : 'bg-ocean-100'}`}
          />
        ))}
      </span>
      {OccupancyStyleMessages[locale][level].shortLabel}
    </span>
  )
}

type Fact = { label: string; value: ReactNode; isWide?: boolean }

function FactGroup({ title, facts }: { title: string; facts: Fact[] }) {
  if (facts.length === 0) return null

  return (
    <div>
      <h3 className="mb-3 text-lg font-semibold text-gray-900">{title}</h3>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
        {facts.map((fact) => (
          <div
            key={fact.label}
            className={`border-t border-gray-200 pt-2 ${fact.isWide ? 'col-span-full' : ''}`}
          >
            <dt className="text-sm text-gray-600">{fact.label}</dt>
            <dd className="mt-0.5 font-medium text-gray-900 tabular-nums">
              {fact.value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

type PracticalInfoCardProps = {
  /** Length shown: ITREM when published, OSM otherwise (see getDisplayLength) */
  length?: number
  /** True when `length` comes from the ITREM sheet */
  isOfficialLength?: boolean
  /** Average width published by ITREM, already formatted */
  width?: string
  soilType?: string
  waves?: string
  occupancyLevel?: 'low' | 'medium' | 'high'
  accessDifficulty?: 'easy' | 'moderate' | 'hard'
  childSafe?: boolean
  naturalShade?: boolean
  lifeguard?: boolean
  /** Shown only when `lifeguard` is true, so it never contradicts that fact */
  lifeguardSeason?: LifeguardSeason
  dogFriendly?: boolean
  waterQuality?: WaterQuality
  waterQualitySource?: WaterQualitySource
  bestSeason?: ('spring' | 'summer' | 'autumn' | 'winter')[]
  orientation?: string
}

export function PracticalInfoCard({
  length,
  isOfficialLength = false,
  width,
  soilType,
  waves,
  occupancyLevel,
  accessDifficulty,
  childSafe,
  naturalShade,
  lifeguard,
  lifeguardSeason,
  dogFriendly,
  waterQuality,
  waterQualitySource,
  bestSeason,
  orientation,
}: PracticalInfoCardProps) {
  const locale = useLocale()
  const { practical: messages } = useMessages(beachMessages)
  const usualWaves = formatUsualWaves(waves, locale)
  const yesNo = (value: boolean): string => (value ? messages.yes : messages.no)
  const orientations: Record<string, string> = messages.orientations

  const beforeGoing: Fact[] = [
    // One fact: where the hours are known they answer "is there a lifeguard?"
    ...(lifeguard && lifeguardSeason
      ? [
          {
            label: messages.lifeguardInSeason(
              getLifeguardSeasonSource(locale).year,
            ),
            value: <LifeguardSchedule season={lifeguardSeason} />,
            isWide: true,
          },
        ]
      : lifeguard === undefined
        ? []
        : [{ label: messages.lifeguard, value: yesNo(lifeguard) }]),
    ...(accessDifficulty
      ? [
          {
            label: messages.access,
            value:
              AccessDifficultyStyleMessages[locale][accessDifficulty].label,
          },
        ]
      : []),
    ...(childSafe === undefined
      ? []
      : [{ label: messages.childSafe, value: yesNo(childSafe) }]),
    ...(dogFriendly === undefined
      ? []
      : [{ label: messages.dogFriendly, value: yesNo(dogFriendly) }]),
    ...(naturalShade === undefined
      ? []
      : [{ label: messages.naturalShade, value: yesNo(naturalShade) }]),
    ...(occupancyLevel
      ? [
          {
            label: messages.summerOccupancy,
            value: <OccupancyMeter level={occupancyLevel} />,
          },
        ]
      : []),
    ...(waterQuality
      ? [
          {
            label: messages.waterQuality,
            isWide: true,
            value: (
              <>
                {WaterQualityStyleMessages[locale][waterQuality].label}
                {waterQualitySource && (
                  <WaterQualityCitation source={waterQualitySource} />
                )}
              </>
            ),
          },
        ]
      : []),
  ]

  const theBeach: Fact[] = [
    ...(length === undefined
      ? []
      : [
          {
            label: messages.length,
            value: isOfficialLength
              ? `${formatBeachLength(length, locale)} (ITREM)`
              : formatBeachLength(length, locale),
          },
        ]),
    ...(width
      ? [{ label: messages.averageWidth, value: `${width} (ITREM)` }]
      : []),
    ...(soilType ? [{ label: messages.soil, value: soilType }] : []),
    ...(usualWaves ? [{ label: messages.usualWaves, value: usualWaves }] : []),
    ...(orientation
      ? [
          {
            label: messages.orientation,
            value: orientations[orientation] ?? orientation,
          },
        ]
      : []),
    ...(bestSeason && bestSeason.length > 0
      ? [
          {
            label: messages.bestSeason,
            value: sentenceList(
              bestSeason.map((s) => messages.seasons[s]),
              locale,
            ),
          },
        ]
      : []),
  ]

  if (beforeGoing.length === 0 && theBeach.length === 0) {
    return null
  }

  return (
    <section aria-label={messages.heading}>
      <h2 className="mb-6 text-3xl font-normal tracking-tight text-gray-900">
        {messages.heading}
      </h2>
      <div className="space-y-8">
        <FactGroup facts={beforeGoing} title={messages.beforeGoing} />
        <FactGroup facts={theBeach} title={messages.theBeach} />
      </div>
    </section>
  )
}
