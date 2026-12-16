import { createFileRoute, Link } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'

import { PageHero } from '@/components/layout/page-hero'
import { canonicalLink, ogUrlMeta } from '@/lib/canonical'
import {
  formatStageKm,
  getGr92Note,
  gr92,
  GR92_PATH,
  gr92BeachCodes,
} from '@/lib/gr92'
import { pictureUrl } from '@/lib/images'

const fetchGr92Beaches = createServerFn({ method: 'GET' }).handler(async () => {
  const { beachToSlug, getAllBeaches } =
    await import('@/lib/db-data/beach-queries')
  const byCode = new Map(
    (await getAllBeaches()).map((beach) => [beach.code, beach]),
  )
  // Trail order; a beach missing from the DB drops out instead of breaking the page
  return gr92BeachCodes.flatMap((code) => {
    const beach = byCode.get(code)
    return beach ? [{ code, name: beach.name, slug: beachToSlug(beach) }] : []
  })
})

const linkClass =
  'underline decoration-gray-400 underline-offset-2 hover:text-ocean-700 focus-visible:ring-2 focus-visible:ring-ocean-500 focus-visible:outline-none'

const description = `El GR-92 recorre ${gr92.lengthText} de la costa de la Región de Murcia en ${String(gr92.stages.length)} etapas, de San Pedro del Pinatar a Águilas. Etapas, distancias y playas del recorrido.`

export const Route = createFileRoute('/gr-92')({
  loader: () => fetchGr92Beaches(),
  head: () => ({
    meta: [
      { title: 'GR-92, el sendero de la Costa Cálida - Playas de Murcia' },
      { name: 'description', content: description },
      ogUrlMeta(GR92_PATH),
    ],
    links: [canonicalLink(GR92_PATH)],
  }),
  component: Gr92Page,
})

function Gr92Page() {
  const beaches = Route.useLoaderData()

  return (
    <main className="min-h-screen bg-sand-50">
      <PageHero
        backgroundAlt="Costa de la Región de Murcia"
        backgroundImage={pictureUrl('hero-municipios.png')}
        breadcrumb={[{ label: 'Inicio', href: '/' }, { label: 'GR-92' }]}
        optimizedName="hero-municipios"
      >
        <p className="mb-3 text-sm font-semibold tracking-widest text-white uppercase">
          Sendero de gran recorrido
        </p>
        <h1 className="mb-4 text-3xl font-normal tracking-tight text-white sm:text-4xl">
          GR-92, el sendero de la Costa Cálida
        </h1>
        <p className="max-w-xl text-lg text-ocean-100">
          {gr92.lengthText.charAt(0).toUpperCase() + gr92.lengthText.slice(1)}{' '}
          en {gr92.stages.length} etapas, de la {gr92.start}, a {gr92.end}
        </p>
      </PageHero>

      <div className="mx-auto max-w-7xl px-4 pt-8 pb-16 sm:px-6 sm:pt-12 sm:pb-20 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-base text-gray-800">
            El GR-92 bordea la costa mediterránea española. En la Región de
            Murcia recorre {gr92.lengthText}, desde la {gr92.start}, hasta{' '}
            {gr92.end}, y pasa por San Pedro del Pinatar, San Javier, Los
            Alcázares, La Unión, Cartagena, Mazarrón, Lorca y Águilas.
          </p>

          <section aria-labelledby="etapas-gr92" className="mt-10">
            <h2
              className="mb-4 text-2xl font-normal tracking-tight text-gray-900"
              id="etapas-gr92"
            >
              Las {gr92.stages.length} etapas
            </h2>
            <ol className="divide-y divide-gray-200 border-y border-gray-200">
              {gr92.stages.map((stage) => (
                <li key={stage.number} className="py-4">
                  <p className="text-sm font-semibold tracking-wider text-ocean-600 uppercase">
                    Etapa {stage.number}
                  </p>
                  <p className="mt-1 text-base font-medium text-gray-900">
                    {stage.route}
                  </p>
                  <p className="mt-1 text-sm text-gray-600 tabular-nums">
                    {formatStageKm(stage.km)} · Dificultad{' '}
                    {stage.difficulty.toLowerCase()} · {stage.duration}
                  </p>
                </li>
              ))}
            </ol>
            <p className="mt-3 text-xs text-gray-600">
              Longitud y etapas según el{' '}
              <a
                className={linkClass}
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
          </section>

          {beaches.length > 0 && (
            <section aria-labelledby="playas-gr92" className="mt-10">
              <h2
                className="mb-4 text-2xl font-normal tracking-tight text-gray-900"
                id="playas-gr92"
              >
                Playas en los puntos de etapa
              </h2>
              <ul className="space-y-3 text-sm text-gray-700">
                {beaches.map((beach) => (
                  <li key={beach.code}>
                    <Link
                      className={`text-base font-medium text-gray-900 ${linkClass}`}
                      params={{ slug: beach.slug }}
                      to="/playas/$slug"
                    >
                      {beach.name}
                    </Link>
                    <span className="block">{getGr92Note(beach.code)}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs text-gray-600">
                Solo figuran las playas y localidades que la guía nombra como
                punto de etapa; el sendero pasa junto a muchas más.
              </p>
            </section>
          )}
        </div>

        <div className="mt-12">
          <Link
            className="inline-flex items-center gap-1.5 rounded-full border border-ocean-200 px-5 py-2.5 text-sm font-medium text-ocean-600 transition-colors hover:bg-ocean-50 hover:text-ocean-700 focus-visible:ring-2 focus-visible:ring-ocean-500 focus-visible:ring-offset-2 focus-visible:outline-none"
            to="/explorar"
          >
            Ver todas las playas
          </Link>
        </div>
      </div>
    </main>
  )
}
