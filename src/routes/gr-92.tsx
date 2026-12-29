import { createFileRoute, Link } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'

import { PageHero } from '@/components/layout/page-hero'
import { StageBeachRow } from '@/features/gr92/stage-beach-row'
import { StageRoute } from '@/features/gr92/stage-route'
import { Band } from '@/features/planning/band'
import { Disclosure } from '@/features/planning/disclosure'
import { FigureRow } from '@/features/planning/figure-row'
import { inlineLinkClass, pillLinkClass } from '@/features/planning/links'
import { useLocale, useMessages } from '@/i18n/locale-context'
import { gr92Messages } from '@/i18n/messages/gr92'
import { planningMessages } from '@/i18n/messages/planning'
import { pageLinks, pageUrlMeta } from '@/lib/canonical'
import {
  getGr92,
  getGr92Note,
  GR92_PATH,
  gr92BeachCodes,
  gr92BeachStage,
  gr92Municipalities,
} from '@/lib/gr92'
import { pictureUrl } from '@/lib/images'
import { required } from '@/lib/required'

const fetchGr92Beaches = createServerFn({ method: 'GET' }).handler(async () => {
  const { beachToSlug, getAllBeaches, getMunicipalityMap } =
    await import('@/lib/db-data/beach-queries')
  const [allBeaches, municipalityMap] = await Promise.all([
    getAllBeaches(),
    getMunicipalityMap(),
  ])
  const byCode = new Map(allBeaches.map((beach) => [beach.code, beach]))
  // Trail order; a beach missing from the DB drops out instead of breaking the page
  return gr92BeachCodes.flatMap((code) => {
    const beach = byCode.get(code)
    return beach
      ? [
          {
            code,
            name: beach.name,
            slug: beachToSlug(beach),
            stage: required(gr92BeachStage[code], `GR-92 stage of ${code}`),
            municipality: municipalityMap.get(beach.municipality)?.name ?? '',
            picture: beach.pictures?.[0],
          },
        ]
      : []
  })
})

export const Route = createFileRoute('/gr-92')({
  loader: () => fetchGr92Beaches(),
  head: ({ match }) => {
    const { locale } = match.context.i18n
    const text = gr92Messages[locale]
    const trail = getGr92(locale)
    return {
      meta: [
        { title: text.documentTitle },
        {
          name: 'description',
          content: text.description(trail.lengthText, trail.stages.length),
        },
        ...pageUrlMeta(GR92_PATH, locale),
      ],
      links: pageLinks(GR92_PATH, locale),
    }
  },
  component: Gr92Page,
})

function Gr92Page() {
  const beaches = Route.useLoaderData()
  const locale = useLocale()
  const text = useMessages(gr92Messages)
  const { home, seeAllBeaches } = useMessages(planningMessages)
  const gr92 = getGr92(locale)
  const figures = [
    {
      value: gr92.lengthText.charAt(0).toUpperCase() + gr92.lengthText.slice(1),
      label: text.endToEnd,
    },
    { value: String(gr92.stages.length), label: text.stages },
    {
      value: String(gr92Municipalities.length),
      label: text.municipalities,
      detail: text.list(gr92Municipalities),
    },
  ]

  return (
    <main className="min-h-screen bg-sand-50">
      <PageHero
        backgroundAlt={text.heroAlt}
        backgroundImage={pictureUrl('hero-gr-92.jpg')}
        breadcrumb={[{ label: home, href: '/' }, { label: 'GR-92' }]}
        optimizedName="hero-gr-92"
      >
        <h1 className="mb-4 text-3xl font-normal tracking-tight text-white sm:text-5xl">
          {text.heading}
        </h1>
        <p className="max-w-4xl text-lg text-pretty text-ocean-100 sm:text-xl">
          {text.heroLead(gr92.start, gr92.end)}
        </p>
      </PageHero>

      <Band labelledBy="cifras-gr92" title={text.figuresTitle}>
        <FigureRow figures={figures} />
      </Band>

      <Band
        labelledBy="etapas-gr92"
        lead={text.stagesLead}
        title={text.stagesTitle(gr92.stages.length)}
        tone="wet"
      >
        <StageRoute beaches={beaches} stages={gr92.stages} />
        {beaches.length > 0 && (
          <Disclosure className="mt-8" summary={text.stagePointBeaches}>
            <ul className="max-w-3xl space-y-3 text-sm text-gray-700">
              {beaches.map((beach) => (
                <li key={beach.code}>
                  <Link
                    className={`text-base font-medium text-gray-900 ${inlineLinkClass}`}
                    params={{ slug: beach.slug }}
                    to="/playas/$slug"
                  >
                    {beach.name}
                  </Link>
                  {getGr92Note(beach.code, locale) && (
                    <span className="block">
                      {getGr92Note(beach.code, locale)}
                    </span>
                  )}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-gray-600">{text.stagePointNote}</p>
          </Disclosure>
        )}
      </Band>

      <Band labelledBy="siguiente-gr92" title={text.beachesTitle}>
        {beaches.length > 0 && (
          <ul className="mb-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {beaches.map((beach) => (
              <li key={beach.code}>
                <StageBeachRow {...beach} />
              </li>
            ))}
          </ul>
        )}
        <Link className={pillLinkClass} to="/explorar">
          {seeAllBeaches}
        </Link>
        <Disclosure className="mt-8" summary={text.sourceAndNotes}>
          <p className="max-w-3xl text-sm text-gray-700">
            {text.sourceBefore}{' '}
            <a
              className={inlineLinkClass}
              href={gr92.source.url}
              rel="noopener noreferrer"
              target="_blank"
            >
              {gr92.source.label}
            </a>{' '}
            {text.sourceAfter(gr92.source.year, gr92.stagesBy)}
          </p>
        </Disclosure>
      </Band>
    </main>
  )
}
