import { createFileRoute } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'

import { PageHero } from '@/components/layout/page-hero'
import { CollectionCard } from '@/features/collections/collection-card'
import { collectionCopy } from '@/features/collections/collection-copy'
import { CollectionRow } from '@/features/collections/collection-row'
import { type Locale, toLocale } from '@/i18n/locale'
import { useMessages } from '@/i18n/locale-context'
import { collectionMessages } from '@/i18n/messages/collections'
import { pageLinks, pageUrlMeta } from '@/lib/canonical'
import { assignCollectionCovers } from '@/lib/collection-covers'
import {
  collections,
  filterBeachesByCollection,
  seaCollections,
} from '@/lib/collections'
import { pictureUrl } from '@/lib/images'

const fetchCollectionsData = createServerFn({ method: 'GET' })
  .validator((data: { locale: Locale } | undefined) => ({
    locale: toLocale(data?.locale),
  }))
  .handler(async ({ data: { locale } }) => {
    const { getAllBeaches } = await import('@/lib/db-data/beach-queries')
    const beaches = await getAllBeaches()
    const covers = assignCollectionCovers(beaches)
    const toItem = (collection: (typeof collections)[number]) => {
      const members = filterBeachesByCollection(beaches, collection)
      const { slug, title, description } = collectionCopy(collection, locale)
      return {
        slug,
        title,
        description,
        beachCount: members.length,
        coverPicture: covers.get(collection.slug)?.pictures?.[0],
      }
    }
    const seas = seaCollections.map(toItem)
    const items = collections.map(toItem)
    return { items, seas }
  })

export const Route = createFileRoute('/colecciones/')({
  loader: ({ context }) =>
    fetchCollectionsData({ data: { locale: context.i18n.locale } }),
  head: ({ match }) => {
    const { locale } = match.context.i18n
    const { index } = collectionMessages[locale]
    return {
      meta: [
        { title: index.documentTitle },
        { name: 'description', content: index.metaDescription },
        ...pageUrlMeta('/colecciones', locale),
      ],
      links: pageLinks('/colecciones', locale),
    }
  },
  component: ColeccionesPage,
})

function ColeccionesPage() {
  const { items, seas } = Route.useLoaderData()
  const { home, index } = useMessages(collectionMessages)

  return (
    <main className="min-h-screen bg-sand-50">
      <PageHero
        backgroundAlt={index.heroAlt}
        backgroundImage={pictureUrl('hero-colecciones.png')}
        breadcrumb={[{ label: home, href: '/' }, { label: index.breadcrumb }]}
        optimizedName="hero-colecciones"
      >
        <p className="mb-3 text-sm font-semibold tracking-widest text-white uppercase">
          {index.eyebrow}
        </p>
        <h1 className="mb-4 text-4xl font-normal tracking-tight text-white sm:text-5xl">
          {index.title}
        </h1>
        <p className="max-w-xl text-lg text-ocean-100">{index.lead}</p>
      </PageHero>

      <div className="mx-auto max-w-7xl px-4 pt-8 pb-16 sm:px-6 sm:pt-12 sm:pb-20 lg:px-8">
        <section className="mb-12">
          <h2 className="mb-5 text-3xl font-normal tracking-tight text-gray-900">
            {index.bySea}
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
            {index.themed}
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
