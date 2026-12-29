import {
  createFileRoute,
  Link,
  notFound,
  useNavigate,
} from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { useMemo } from 'react'

import type { BeachSearchParams } from '@/lib/beach-filters'

import { NotFound } from '@/components/layout/not-found'
import { PageHero } from '@/components/layout/page-hero'
import { EmptyState } from '@/components/ui/empty-state'
import { BeachCard } from '@/features/beaches/beach-card'
import { useCardFlags } from '@/features/beaches/use-card-flags'
import { useCardWeather } from '@/features/beaches/use-card-weather'
import { collectionCopy } from '@/features/collections/collection-copy'
import { MarMenorReportCard } from '@/features/collections/mar-menor-report-card'
import { SeaTemperatureNormalsCard } from '@/features/collections/sea-temperature-normals-card'
import { Pagination } from '@/features/listing/pagination'
import { ResultsSummary } from '@/features/listing/results-summary'
import { SortSelect } from '@/features/listing/sort-select'
import { type Locale, toLocale } from '@/i18n/locale'
import { useLocale } from '@/i18n/locale-context'
import { collectionMessages } from '@/i18n/messages/collections'
import { photoFirst, sortBeaches } from '@/lib/beach-filters'
import { pageLinks, pageUrlMeta } from '@/lib/canonical'
import { pickCollectionHeroPicture } from '@/lib/collection-covers'
import {
  allCollections,
  filterBeachesByCollection,
  getCollectionBySlug,
} from '@/lib/collections'
import { validateListingSearch } from '@/lib/explorer-search'
import { parseImageFilename, pictureUrl } from '@/lib/images'
import {
  getMarMenorReport,
  MAR_MENOR_COLLECTION_SLUG,
} from '@/lib/mar-menor-report'
import {
  MEDITERRANEAN_COLLECTION_SLUG,
  seaTemperatureNormals,
} from '@/lib/sea-temperature-normals'

const fetchCollectionData = createServerFn({ method: 'GET' })
  .validator((data: { slug: string; locale: Locale }) => {
    if (typeof data.slug !== 'string' || !data.slug.trim()) {
      throw new Error('Invalid slug')
    }
    return { slug: data.slug.trim(), locale: toLocale(data.locale) }
  })
  .handler(async ({ data }) => {
    const {
      beachToSlug: toSlug,
      getAllBeaches,
      getAllTags,
      getMunicipalityMap,
    } = await import('@/lib/db-data/beach-queries')
    const { localizeBeach, localizeTags } =
      await import('@/lib/db-data/localize')
    const collection = getCollectionBySlug(data.slug)
    if (!collection) return null

    const [beaches, tags, municipalityMap] = await Promise.all([
      getAllBeaches(),
      getAllTags(),
      getMunicipalityMap(),
    ])

    const filtered = filterBeachesByCollection(beaches, collection)
    const items = filtered.map((beach) => ({
      beach: localizeBeach(beach, data.locale),
      municipality: municipalityMap.get(beach.municipality) ?? {
        name: '',
        id: '',
      },
      slug: toSlug(beach),
    }))

    return {
      collection: collectionCopy(collection, data.locale),
      heroPicture: pickCollectionHeroPicture(beaches, collection.slug),
      items,
      tags: localizeTags(tags, data.locale),
    }
  })

export const Route = createFileRoute('/colecciones/$slug')({
  validateSearch: validateListingSearch,
  notFoundComponent: NotFound,
  loader: async ({ params, context }) => {
    const data = await fetchCollectionData({
      data: { slug: params.slug, locale: context.i18n.locale },
    })
    if (!data) throw notFound()
    return data
  },
  head: ({ loaderData, match }) => {
    const { locale } = match.context.i18n
    const { detail } = collectionMessages[locale]
    if (!loaderData) {
      return { meta: [{ title: detail.notFoundTitle }] }
    }
    return {
      meta: [
        {
          title: detail.documentTitle(loaderData.collection.title),
        },
        {
          name: 'description',
          content: loaderData.collection.metaDescription,
        },
        ...pageUrlMeta(`/colecciones/${loaderData.collection.slug}`, locale),
      ],
      links: pageLinks(`/colecciones/${loaderData.collection.slug}`, locale),
    }
  },
  component: CollectionPage,
})

function CollectionPage() {
  const { collection, items, tags, heroPicture } = Route.useLoaderData()
  const locale = useLocale()
  const { home, index, detail } = collectionMessages[locale]
  const heroFile = heroPicture ?? 'hero-colecciones.png'
  const beaches = useMemo(() => items.map((i) => i.beach), [items])
  const weatherData = useCardWeather(beaches)
  const flagData = useCardFlags(beaches)
  const PAGE_SIZE = 15
  const search = Route.useSearch()
  const navigate = useNavigate({ from: Route.fullPath })
  const sort = search.sort ?? 'recomendados'
  const sortedItems = useMemo(() => {
    const itemByCode = new Map(items.map((i) => [i.beach.code, i]))
    const municipalityNames = new Map(
      items.map((i) => [i.beach.municipality, i.municipality.name]),
    )
    const sorted = sortBeaches(
      items.map((i) => i.beach),
      sort,
      undefined,
      (id) => municipalityNames.get(id) ?? '',
    )
    return (sort === 'recomendados' ? photoFirst(sorted) : sorted)
      .map((beach) => itemByCode.get(beach.code))
      .filter((item): item is NonNullable<typeof item> => item != null)
  }, [items, sort])
  const totalPages = Math.ceil(sortedItems.length / PAGE_SIZE)
  const currentPage = Math.min(search.page ?? 1, totalPages || 1)
  const visibleItems = sortedItems.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  )

  function handleSortChange(nextSort: NonNullable<BeachSearchParams['sort']>) {
    void navigate({
      search: {
        sort: nextSort === 'recomendados' ? undefined : nextSort,
      },
      resetScroll: false,
    })
  }

  function handlePageChange(page: number) {
    void navigate({
      search: (prev) => ({ ...prev, page: page > 1 ? page : undefined }),
      resetScroll: false,
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <main className="min-h-screen bg-sand-50">
      <PageHero
        backgroundAlt={index.heroAlt}
        backgroundImage={pictureUrl(heroFile)}
        breadcrumb={[
          { label: home, href: '/' },
          { label: index.breadcrumb, href: '/colecciones' },
          { label: collection.title },
        ]}
        // Beach photos vary in size, so they are served at 1200px only
        optimizedMaxWidth={heroPicture ? 1200 : undefined}
        optimizedName={parseImageFilename(heroFile).baseName}
      >
        <h1 className="mb-4 text-3xl font-normal tracking-tight text-white sm:text-4xl">
          {collection.title}
        </h1>
        <p className="max-w-4xl text-lg text-pretty text-ocean-100">
          {collection.description}
        </p>
      </PageHero>

      <div className="mx-auto max-w-7xl px-4 pt-8 pb-16 sm:px-6 sm:pt-12 sm:pb-20 lg:px-8">
        {items.length > 0 && (
          <div className="mb-6 flex items-center justify-between">
            <ResultsSummary
              currentPage={currentPage}
              totalItems={sortedItems.length}
              totalPages={totalPages}
            />
            <SortSelect value={sort} onChange={handleSortChange} />
          </div>
        )}

        {items.length === 0 ? (
          <EmptyState
            description={detail.noResultsDescription}
            title={detail.noResultsTitle}
          />
        ) : (
          <>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3 xl:gap-6">
              {visibleItems.map(({ beach, municipality, slug }) => (
                <BeachCard
                  key={beach.code}
                  beach={beach}
                  flag={flagData[beach.code]}
                  municipality={municipality}
                  slug={slug}
                  tags={tags}
                  weather={weatherData[beach.code]}
                />
              ))}
            </div>
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
            />
          </>
        )}

        {collection.slug === MAR_MENOR_COLLECTION_SLUG && (
          // After the beaches: the lagoon's state is context, not the listing
          <div className="mt-16 sm:mt-20">
            <MarMenorReportCard report={getMarMenorReport(locale)} />
          </div>
        )}

        {collection.slug === MEDITERRANEAN_COLLECTION_SLUG && (
          <div className="mt-16 sm:mt-20">
            <SeaTemperatureNormalsCard normals={seaTemperatureNormals} />
          </div>
        )}

        <div className="mt-12 text-center">
          <Link
            className="inline-flex items-center gap-1.5 rounded-full border border-ocean-200 px-5 py-2.5 text-sm font-medium text-ocean-600 transition-colors hover:bg-ocean-50 hover:text-ocean-700 focus-visible:ring-2 focus-visible:ring-ocean-500 focus-visible:ring-offset-2 focus-visible:outline-none"
            to="/colecciones"
          >
            {detail.back}
          </Link>
        </div>
      </div>
    </main>
  )
}

export function getStaticPaths() {
  return allCollections.map((c) => ({
    params: { slug: c.slug },
  }))
}
