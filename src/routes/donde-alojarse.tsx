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
import { type Locale, toLocale } from '@/i18n/locale'
import { useLocale, useMessages } from '@/i18n/locale-context'
import { layoutMessages } from '@/i18n/messages/layout'
import { planningMessages } from '@/i18n/messages/planning'
import { pageLinks, pageUrlMeta } from '@/lib/canonical'
import { pictureUrl } from '@/lib/images'
import { getLifeguardSeasonSource } from '@/lib/lifeguard-season'
import { getFactSources, getMunicipalityFacts } from '@/lib/municipality-facts'
import {
  buildBaseProfiles,
  groupBasesByGoodFor,
  stayBases,
} from '@/lib/stay-bases'

const WHERE_TO_STAY_PATH = '/donde-alojarse'

const fetchBaseCards = createServerFn({ method: 'GET' })
  .validator((data: { locale: Locale } | undefined) => ({
    locale: toLocale(data?.locale),
  }))
  .handler(async ({ data }): Promise<BaseCardData[]> => {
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
      buildBaseProfiles(beaches, data.locale)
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
  })

export const Route = createFileRoute('/donde-alojarse')({
  loader: ({ context }) =>
    fetchBaseCards({ data: { locale: context.i18n.locale } }),
  head: ({ match }) => {
    const { locale } = match.context.i18n
    const { documentTitle, description } = planningMessages[locale].whereToStay
    return {
      meta: [
        { title: documentTitle },
        { name: 'description', content: description },
        ...pageUrlMeta(WHERE_TO_STAY_PATH, locale),
      ],
      links: pageLinks(WHERE_TO_STAY_PATH, locale),
    }
  },
  component: WhereToStayPage,
})

function WhereToStayPage() {
  const bases = Route.useLoaderData()
  const [need, setNeed] = useState<GoodFor>()
  const locale = useLocale()
  const lifeguardSeasonSource = getLifeguardSeasonSource(locale)
  const factSources = getFactSources(locale)
  const { nav } = useMessages(layoutMessages)
  const {
    whereToStay: text,
    home,
    seeAllBeaches,
    sources,
  } = useMessages(planningMessages)
  const shown = new Set(bases.map((base) => base.id))
  const needs = groupBasesByGoodFor(
    stayBases.filter((base) => shown.has(base.id)),
    locale,
  )
  return (
    <main className="min-h-screen bg-sand-50">
      <PageHero
        backgroundAlt={text.heroAlt}
        backgroundImage={pictureUrl('hero-donde-alojarse.jpg')}
        breadcrumb={[{ label: home, href: '/' }, { label: nav.whereToStay }]}
        optimizedMaxWidth={2591}
        optimizedName="hero-donde-alojarse"
      >
        <h1 className="mb-4 text-3xl font-normal tracking-tight text-white sm:text-5xl">
          {text.heading}
        </h1>
        <p className="max-w-4xl text-lg text-pretty text-ocean-100 sm:text-xl">
          {text.heroLead(bases.length)}
        </p>
      </PageHero>

      <Band labelledBy="que-buscas" title={text.needTitle}>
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
        title={text.nextTitle}
        tone="night"
      >
        <div className="flex flex-wrap gap-3">
          <Link className={pillLinkOnNightClass} to="/cuando-ir">
            {nav.whenToGo}
          </Link>
          <Link className={pillLinkOnNightClass} to="/explorar">
            {seeAllBeaches}
          </Link>
        </div>
        <Disclosure className="mt-8" summary={sources} tone="night">
          <p className="max-w-3xl text-sm text-ocean-100">
            {text.lifeguardSource}{' '}
            <a
              className={inlineLinkOnNightClass}
              href={lifeguardSeasonSource.url}
              rel="noopener noreferrer"
              target="_blank"
            >
              {lifeguardSeasonSource.label}
            </a>
            . {text.bedsSource}{' '}
            <a
              className={inlineLinkOnNightClass}
              href={factSources.touristHousing.url}
              rel="noopener noreferrer"
              target="_blank"
            >
              {factSources.touristHousing.label}
            </a>
            {text.sourcesTail} {text.figuresNote}
          </p>
        </Disclosure>
      </Band>
    </main>
  )
}
