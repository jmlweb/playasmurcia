import { createFileRoute } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'

import { PageHero } from '@/components/layout/page-hero'
import { MunicipalityCard } from '@/features/municipalities/municipality-card'
import { MunicipalityRow } from '@/features/municipalities/municipality-row'
import { pageLinks, pageUrlMeta } from '@/lib/canonical'
import { pictureUrl } from '@/lib/images'

const fetchMunicipalitiesData = createServerFn({ method: 'GET' }).handler(
  async () => {
    const { getAllBeaches, getAllMunicipalities } =
      await import('@/lib/db-data/beach-queries')
    const { addMunicipalityCovers } = await import('@/lib/home-curation')
    const {
      buildMunicipalityNavWithBlueFlag,
      sortMunicipalitiesAlphabetically,
    } = await import('@/lib/nav-builders')
    const [beaches, municipalities] = await Promise.all([
      getAllBeaches(),
      getAllMunicipalities(),
    ])
    // Covers rely on the nav being index-aligned with the municipality list,
    // so empty municipalities are dropped after they are attached.
    const withCovers = addMunicipalityCovers(
      buildMunicipalityNavWithBlueFlag(beaches, municipalities),
      beaches,
    )
    return sortMunicipalitiesAlphabetically(withCovers).filter(
      (municipality) => municipality.beachCount > 0,
    )
  },
)

export const Route = createFileRoute('/municipios/')({
  loader: () => fetchMunicipalitiesData(),
  head: ({ match }) => ({
    meta: [
      { title: 'Municipios con Playas - Playas de Murcia' },
      {
        name: 'description',
        content:
          'Descubre las playas de cada municipio costero de la Región de Murcia: Cartagena, Mazarrón, San Javier, Águilas y más.',
      },
      ...pageUrlMeta('/municipios', match.context.i18n.locale),
    ],
    links: pageLinks('/municipios', match.context.i18n.locale),
  }),
  component: MunicipiosPage,
})

function MunicipiosPage() {
  const municipalities = Route.useLoaderData()

  return (
    <main className="min-h-screen bg-sand-50">
      <PageHero
        backgroundAlt="Costa de la Región de Murcia"
        backgroundImage={pictureUrl('hero-municipios.png')}
        breadcrumb={[{ label: 'Inicio', href: '/' }, { label: 'Municipios' }]}
        optimizedName="hero-municipios"
      >
        <p className="mb-3 text-sm font-semibold tracking-widest text-white uppercase">
          Costa Cálida
        </p>
        <h1 className="mb-4 text-4xl font-normal tracking-tight text-white sm:text-5xl">
          Municipios con playas
        </h1>
        <p className="max-w-xl text-lg text-ocean-100">
          Los {municipalities.length} municipios costeros, por orden alfabético.
        </p>
      </PageHero>

      <div className="mx-auto max-w-7xl px-4 pt-8 pb-16 sm:px-6 sm:pt-12 sm:pb-20 lg:px-8">
        {/* Phones get the homepage's compact rows: eight photo cards took 4,200px */}
        <ul className="grid grid-cols-1 gap-3 sm:hidden">
          {municipalities.map((municipality) => (
            <li key={municipality.slug}>
              <MunicipalityRow {...municipality} />
            </li>
          ))}
        </ul>
        <ul className="hidden gap-5 sm:grid sm:grid-cols-2 lg:grid-cols-4">
          {municipalities.map((municipality) => (
            <li key={municipality.slug}>
              <MunicipalityCard {...municipality} />
            </li>
          ))}
        </ul>
      </div>
    </main>
  )
}
