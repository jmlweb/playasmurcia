import { createFileRoute, Link } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { useState } from 'react'

import type { BaseCardData } from '@/features/planning/base-card'
import type { GoodFor } from '@/lib/stay-bases'

import { PageHero } from '@/components/layout/page-hero'
import { Band } from '@/features/planning/band'
import { BaseCard } from '@/features/planning/base-card'
import { Disclosure } from '@/features/planning/disclosure'
import {
  inlineLinkOnNightClass,
  pillLinkOnNightClass,
} from '@/features/planning/links'
import { NeedFilter } from '@/features/planning/need-filter'
import { pageLinks, pageUrlMeta } from '@/lib/canonical'
import { pictureUrl } from '@/lib/images'
import { lifeguardSeasonSource } from '@/lib/lifeguard-season'
import { factSources, getMunicipalityFacts } from '@/lib/municipality-facts'
import {
  buildBaseProfiles,
  groupBasesByGoodFor,
  stayBases,
} from '@/lib/stay-bases'

const WHERE_TO_STAY_PATH = '/donde-alojarse'

const fetchBaseCards = createServerFn({ method: 'GET' }).handler(
  async (): Promise<BaseCardData[]> => {
    const {
      beachToSlug,
      getAllBeaches,
      getMunicipalityMap,
      municipalityToSlug,
    } = await import('@/lib/db-data/beach-queries')

    const [beaches, municipalities] = await Promise.all([
      getAllBeaches(),
      getMunicipalityMap(),
    ])
    return (
      buildBaseProfiles(beaches)
        // A base whose zones lost every beach would be an empty card
        .filter((profile) => profile.beachCount > 0)
        .map(
          ({
            base,
            topBeaches,
            coverBeach,
            municipalities: indices,
            ...profile
          }) => ({
            ...profile,
            id: base.id,
            name: base.name,
            summary: base.summary,
            goodFor: base.goodFor,
            municipalities: indices.flatMap((index) => {
              const municipality = municipalities.get(index)
              return municipality
                ? [
                    {
                      name: municipality.name,
                      slug: municipalityToSlug(municipality),
                      touristBeds: getMunicipalityFacts(municipality.id)
                        .touristHousing?.beds,
                    },
                  ]
                : []
            }),
            topBeaches: topBeaches.map((beach) => ({
              name: beach.name,
              slug: beachToSlug(beach),
            })),
            cover: coverBeach?.pictures?.[0]
              ? {
                  picture: coverBeach.pictures[0],
                  beachName: coverBeach.name,
                  beachSlug: beachToSlug(coverBeach),
                }
              : undefined,
          }),
        )
    )
  },
)

const description = `Dónde alojarse en la costa de la Región de Murcia: las zonas comparadas por sus playas, de San Pedro del Pinatar a Águilas, para elegir base antes de reservar.`

export const Route = createFileRoute('/donde-alojarse')({
  loader: () => fetchBaseCards(),
  head: ({ match }) => ({
    meta: [
      { title: 'Dónde alojarse en la costa de Murcia - Playas de Murcia' },
      { name: 'description', content: description },
      ...pageUrlMeta(WHERE_TO_STAY_PATH, match.context.i18n.locale),
    ],
    links: pageLinks(WHERE_TO_STAY_PATH, match.context.i18n.locale),
  }),
  component: WhereToStayPage,
})

function WhereToStayPage() {
  const bases = Route.useLoaderData()
  const [need, setNeed] = useState<GoodFor>()
  const shown = new Set(bases.map((base) => base.id))
  const needs = groupBasesByGoodFor(
    stayBases.filter((base) => shown.has(base.id)),
  )
  return (
    <main className="min-h-screen bg-sand-50">
      <PageHero
        backgroundAlt="Paseo de la playa de La Ermita, Puerto de Mazarrón"
        backgroundImage={pictureUrl('hero-donde-alojarse.jpg')}
        breadcrumb={[
          { label: 'Inicio', href: '/' },
          { label: 'Dónde alojarse' },
        ]}
        optimizedMaxWidth={2591}
        optimizedName="hero-donde-alojarse"
      >
        <h1 className="mb-4 text-3xl font-normal tracking-tight text-white sm:text-5xl">
          Dónde alojarse en la costa de Murcia
        </h1>
        <p className="max-w-xl text-lg text-ocean-100 sm:text-xl">
          {bases.length} zonas comparadas por sus playas, de norte a sur. No
          recomendamos hoteles.
        </p>
      </PageHero>

      <Band labelledBy="que-buscas" title="¿Qué buscas?">
        <NeedFilter
          labelledBy="que-buscas"
          needs={needs.map(({ goodFor, label, bases: withNeed }) => ({
            goodFor,
            label,
            count: withNeed.length,
          }))}
          selected={need}
          zones={bases}
          onSelect={setNeed}
        />
      </Band>

      {/* Only the zones that serve the chosen need: a dimmed slide would fail contrast */}
      {bases
        .filter((base) => need === undefined || base.goodFor.includes(need))
        .map((base, index) => (
          <BaseCard
            key={base.id}
            base={base}
            isFlipped={index % 2 === 1}
            tone={index % 2 === 0 ? 'wet' : 'sand'}
          />
        ))}

      <Band
        labelledBy="siguiente-donde-alojarse"
        title="Ahora, elige fechas"
        tone="night"
      >
        <div className="flex flex-wrap gap-3">
          <Link className={pillLinkOnNightClass} to="/cuando-ir">
            Cuándo ir
          </Link>
          <Link className={pillLinkOnNightClass} to="/explorar">
            Ver todas las playas
          </Link>
        </div>
        <Disclosure className="mt-8" summary="Fuentes" tone="night">
          <p className="max-w-3xl text-sm text-ocean-100">
            Playas con socorrista según el{' '}
            <a
              className={inlineLinkOnNightClass}
              href={lifeguardSeasonSource.url}
              rel="noopener noreferrer"
              target="_blank"
            >
              {lifeguardSeasonSource.label}
            </a>
            . Plazas en viviendas turísticas:{' '}
            <a
              className={inlineLinkOnNightClass}
              href={factSources.touristHousing.url}
              rel="noopener noreferrer"
              target="_blank"
            >
              {factSources.touristHousing.label}
            </a>
            ; la cifra es de todo el municipio, no de la zona. Las descripciones
            son propias.
          </p>
        </Disclosure>
      </Band>
    </main>
  )
}
