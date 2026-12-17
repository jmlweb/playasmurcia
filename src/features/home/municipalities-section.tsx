import { type RefObject, useState } from 'react'

import type { CoastChartData } from '@/lib/coast-chart'
import type { CoastSeaSlug, CoastToday } from '@/lib/coast-today'
import type { MunicipalityCardData } from '@/lib/home-curation'

import { MunicipalityRow } from '@/features/municipalities/municipality-row'
import { useMessages } from '@/i18n/locale-context'
import { homeMessages } from '@/i18n/messages/home'

import { CoastChart } from './coast-chart'
import { CoastTodayStrip } from './coast-today-strip'

type MunicipalitiesSectionProps = {
  ref: RefObject<HTMLElement | null>
  municipalityNav: MunicipalityCardData[]
  coastChart?: CoastChartData
  today: CoastToday | undefined
  isTodayLoading: boolean
  expectsFlags: boolean
  seaBeachCounts: Record<CoastSeaSlug, number>
}

export function MunicipalitiesSection({
  ref,
  municipalityNav,
  coastChart,
  today,
  isTodayLoading,
  expectsFlags,
  seaBeachCounts,
}: MunicipalitiesSectionProps) {
  // Shared by the chart and the rows: pointing at either one marks the other
  const [activeMunicipality, setActiveMunicipality] = useState<string>()
  const [activeSea, setActiveSea] = useState<CoastSeaSlug>()
  const messages = useMessages(homeMessages).municipalities

  return (
    <section
      ref={ref}
      className="reveal mx-auto max-w-7xl px-4 pt-8 pb-12 sm:px-6 sm:pt-12 sm:pb-16 lg:px-8 lg:pb-20"
    >
      <div className="mb-6">
        <p className="overline-accent mb-2 text-sm font-semibold tracking-wider text-ocean-600 uppercase">
          {messages.eyebrow}
        </p>
        <h2 className="text-3xl font-normal tracking-tight text-gray-900 sm:text-4xl">
          {messages.title}
        </h2>
      </div>
      {/* From lg the towns sit beside the chart, so a label and its row are on screen together */}
      <div className="grid gap-y-6 lg:grid-cols-3 lg:gap-x-10">
        {/* Today's conditions are the chart's key: its sea rows and flag dots explain the drawing below */}
        <div className="border-y border-gray-200 py-6 lg:col-span-2">
          <CoastTodayStrip
            beachCounts={seaBeachCounts}
            className={coastChart ? 'mb-4' : undefined}
            expectsFlags={expectsFlags}
            isLoading={isTodayLoading}
            today={today}
            onActiveSeaChange={setActiveSea}
          />
          {coastChart ? (
            <CoastChart
              activeMunicipality={activeMunicipality}
              activeSea={activeSea}
              beachFlags={today?.beachFlags}
              chart={coastChart}
              onActiveMunicipalityChange={setActiveMunicipality}
            />
          ) : null}
        </div>
        <ul className="grid content-start gap-2 sm:grid-cols-2 sm:gap-3 lg:grid-cols-1 lg:gap-2">
          {municipalityNav.map((m) => (
            <li
              key={m.slug}
              onBlur={() => {
                setActiveMunicipality(undefined)
              }}
              onFocus={() => {
                setActiveMunicipality(m.slug)
              }}
              onPointerEnter={() => {
                setActiveMunicipality(m.slug)
              }}
              onPointerLeave={() => {
                setActiveMunicipality(undefined)
              }}
            >
              <MunicipalityRow
                {...m}
                isActive={activeMunicipality === m.slug}
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
