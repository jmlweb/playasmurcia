import { createFileRoute } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'

import { PageHero } from '@/components/layout/page-hero'
import { CollectionCard } from '@/features/collections/collection-card'
import { CollectionRow } from '@/features/collections/collection-row'
import { pageLinks, pageUrlMeta } from '@/lib/canonical'
import { assignCollectionCovers } from '@/lib/collection-covers'
import {
  collections,
  filterBeachesByCollection,
  seaCollections,
} from '@/lib/collections'
import { pictureUrl } from '@/lib/images'

const fetchCollectionsData = createServerFn({ method: 'GET' }).handler(
  async () => {
    const { getAllBeaches } = await import('@/lib/db-data/beach-queries')
    const beaches = await getAllBeaches()
    const covers = assignCollectionCovers(beaches)
    const toItem = (collection: (typeof collections)[number]) => {
      const members = filterBeachesByCollection(beaches, collection)
      return {
        slug: collection.slug,
        title: collection.title,
        description: collection.description,
        beachCount: members.length,
        coverPicture: covers.get(collection.slug)?.pictures?.[0],
      }
    }
    const seas = seaCollections.map(toItem)
    const items = collections.map(toItem)
    return { items, seas }
  },
)

export const Route = createFileRoute('/colecciones/')({
  loader: () => fetchCollectionsData(),
  head: ({ match }) => ({
    meta: [
      {
        title: 'Colecciones de Playas - Playas de Murcia',
      },
      {
        name: 'description',
        content:
          'Explora nuestras colecciones temáticas de playas: familiares, nudistas, con chiringuito, bandera azul y más.',
      },
      ...pageUrlMeta('/colecciones', match.context.i18n.locale),
    ],
    links: pageLinks('/colecciones', match.context.i18n.locale),
  }),
  component: ColeccionesPage,
})

function ColeccionesPage() {
  const { items, seas } = Route.useLoaderData()

  return (
    <main className="min-h-screen bg-sand-50">
      <PageHero
        backgroundAlt="Playas de la Región de Murcia"
        backgroundImage={pictureUrl('hero-colecciones.png')}
        breadcrumb={[{ label: 'Inicio', href: '/' }, { label: 'Colecciones' }]}
        optimizedName="hero-colecciones"
      >
        <p className="mb-3 text-sm font-semibold tracking-widest text-white uppercase">
          Costa Cálida
        </p>
        <h1 className="mb-4 text-4xl font-normal tracking-tight text-white sm:text-5xl">
          Colecciones de playas
        </h1>
        <p className="max-w-xl text-lg text-ocean-100">
          Las playas agrupadas por mar y por tema.
        </p>
      </PageHero>

      <div className="mx-auto max-w-7xl px-4 pt-8 pb-16 sm:px-6 sm:pt-12 sm:pb-20 lg:px-8">
        <section className="mb-12">
          <h2 className="mb-5 text-3xl font-normal tracking-tight text-gray-900">
            Playas por mar
          </h2>
          {/* Phones get compact rows: one photo card each made the page 7,400px tall */}
          <ul className="grid grid-cols-1 gap-3 sm:hidden">
            {seas.map((sea) => (
              <li key={sea.slug}>
                <CollectionRow {...sea} />
              </li>
            ))}
          </ul>
          <ul className="hidden gap-5 sm:grid sm:grid-cols-2 xl:gap-6">
            {seas.map((sea) => (
              <li key={sea.slug}>
                <CollectionCard {...sea} isWide />
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="mb-5 text-3xl font-normal tracking-tight text-gray-900">
            Colecciones temáticas
          </h2>
          <ul className="grid grid-cols-1 gap-3 sm:hidden">
            {items.map((item) => (
              <li key={item.slug}>
                <CollectionRow {...item} />
              </li>
            ))}
          </ul>
          <ul className="hidden gap-5 sm:grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 xl:gap-6">
            {items.map((item) => (
              <li key={item.slug}>
                <CollectionCard {...item} />
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  )
}
