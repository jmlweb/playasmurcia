import { type RefObject, useState } from 'react'

import type { CoastChartData } from '@/lib/coast-chart'
import type { MunicipalityCardData } from '@/lib/home-curation'

import { MunicipalityCard } from '@/features/municipalities/municipality-card'

import { CoastChart } from './coast-chart'

type MunicipalitiesSectionProps = {
  ref: RefObject<HTMLElement | null>
  municipalityNav: MunicipalityCardData[]
  coastChart?: CoastChartData
}

export function MunicipalitiesSection({
  ref,
  municipalityNav,
  coastChart,
}: MunicipalitiesSectionProps) {
  // Shared by the chart and the cards: pointing at either one marks the other
  const [activeMunicipality, setActiveMunicipality] = useState<string>()

  return (
    <section
      ref={ref}
      className="reveal mx-auto max-w-7xl px-4 pb-12 sm:px-6 sm:pb-16 lg:px-8 lg:pb-20"
    >
      <div>
        <div className="mb-8 flex items-end justify-between">
          <div>
            <p className="overline-accent mb-2 text-sm font-semibold tracking-wider text-ocean-600 uppercase">
              Explora por zona
            </p>
            <h2 className="text-3xl font-normal tracking-tight text-gray-900 sm:text-4xl">
              Municipios costeros
            </h2>
          </div>
        </div>
        {coastChart ? (
          <div className="mb-8 border-y border-gray-200 py-6 sm:mb-10 sm:py-8">
            <CoastChart
              activeMunicipality={activeMunicipality}
              chart={coastChart}
              onActiveMunicipalityChange={setActiveMunicipality}
            />
          </div>
        ) : null}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4 xl:gap-6">
          {municipalityNav.map((m) => (
            <div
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
              <MunicipalityCard {...m} isRowOnPhone />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
