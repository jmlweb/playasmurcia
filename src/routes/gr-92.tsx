import { createFileRoute, Link } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'

import { PageHero } from '@/components/layout/page-hero'
import { StageBeachRow } from '@/features/gr92/stage-beach-row'
import { StageRoute } from '@/features/gr92/stage-route'
import { Band } from '@/features/planning/band'
import { Disclosure } from '@/features/planning/disclosure'
import { FigureRow } from '@/features/planning/figure-row'
import { inlineLinkClass, pillLinkClass } from '@/features/planning/links'
import { pageLinks, pageUrlMeta } from '@/lib/canonical'
import {
  getGr92Note,
  gr92,
  GR92_PATH,
  gr92BeachCodes,
  gr92BeachStage,
  gr92Municipalities,
} from '@/lib/gr92'
import { pictureUrl } from '@/lib/images'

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
            stage: gr92BeachStage[code],
            municipality: municipalityMap.get(beach.municipality)?.name ?? '',
            picture: beach.pictures?.[0],
          },
        ]
      : []
  })
})

const description = `El GR-92 recorre ${gr92.lengthText} de la costa de la Región de Murcia en ${String(gr92.stages.length)} etapas, de San Pedro del Pinatar a Águilas. Etapas, distancias y playas del recorrido.`

export const Route = createFileRoute('/gr-92')({
  loader: () => fetchGr92Beaches(),
  head: ({ match }) => ({
    meta: [
      { title: 'GR-92, el sendero de la Costa Cálida - Playas de Murcia' },
      { name: 'description', content: description },
      ...pageUrlMeta(GR92_PATH, match.context.i18n.locale),
    ],
    links: pageLinks(GR92_PATH, match.context.i18n.locale),
  }),
  component: Gr92Page,
})

function Gr92Page() {
  const beaches = Route.useLoaderData()
  const figures = [
    {
      value: gr92.lengthText.charAt(0).toUpperCase() + gr92.lengthText.slice(1),
      label: 'De punta a punta',
    },
    { value: String(gr92.stages.length), label: 'Etapas' },
    {
      value: String(gr92Municipalities.length),
      label: 'Municipios',
      detail: `${gr92Municipalities.slice(0, -1).join(', ')} y ${gr92Municipalities.at(-1) ?? ''}`,
    },
  ]

  return (
    <main className="min-h-screen bg-sand-50">
      <PageHero
        backgroundAlt="Costa de Calblanque sobre la playa Negrete"
        backgroundImage={pictureUrl('hero-gr-92.jpg')}
        breadcrumb={[{ label: 'Inicio', href: '/' }, { label: 'GR-92' }]}
        optimizedName="hero-gr-92"
      >
        <h1 className="mb-4 text-3xl font-normal tracking-tight text-white sm:text-5xl">
          GR-92, el sendero de la Costa Cálida
        </h1>
        <p className="max-w-xl text-lg text-ocean-100 sm:text-xl">
          De la {gr92.start}, a {gr92.end}.
        </p>
      </PageHero>

      <Band labelledBy="cifras-gr92" title="La costa entera, a pie">
        <FigureRow figures={figures} />
      </Band>

      <Band
        labelledBy="etapas-gr92"
        lead="La guía recomienda las etapas de dificultad alta solo a personas expertas."
        title={`Las ${String(gr92.stages.length)} etapas`}
        tone="wet"
      >
        <StageRoute beaches={beaches} stages={gr92.stages} />
        {beaches.length > 0 && (
          <Disclosure className="mt-8" summary="Playas en los puntos de etapa">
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
                  {getGr92Note(beach.code) && (
                    <span className="block">{getGr92Note(beach.code)}</span>
                  )}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-gray-600">
              Solo figuran las playas y localidades que la guía nombra como
              punto de etapa; el sendero pasa junto a muchas más.
            </p>
          </Disclosure>
        )}
      </Band>

      <Band labelledBy="siguiente-gr92" title="Las playas del camino">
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
          Ver todas las playas
        </Link>
        <Disclosure className="mt-8" summary="Fuente y avisos">
          <p className="max-w-3xl text-sm text-gray-700">
            Longitud y etapas según el{' '}
            <a
              className={inlineLinkClass}
              href={gr92.source.url}
              rel="noopener noreferrer"
              target="_blank"
            >
              {gr92.source.label}
            </a>{' '}
            ({gr92.source.year}). El reparto en etapas es la propuesta de la
            editorial {gr92.stagesBy}. Los tiempos son aproximados y la guía
            recomienda las etapas de dificultad alta solo a personas expertas.
          </p>
        </Disclosure>
      </Band>
    </main>
  )
}
