import {
  createFileRoute,
  Link,
  notFound,
  redirect,
  useNavigate,
} from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { Fragment, useMemo, useState } from 'react'

import type { BeachSearchParams } from '@/lib/beach-filters'

import { NotFound } from '@/components/layout/not-found'
import { PageHero } from '@/components/layout/page-hero'
import { EmptyState } from '@/components/ui/empty-state'
import { BeachCard } from '@/features/beaches/beach-card'
import { useCardFlags } from '@/features/beaches/use-card-flags'
import { useCardWeather } from '@/features/beaches/use-card-weather'
import { ChipFilterBar } from '@/features/listing/chip-filter-bar'
import { Pagination } from '@/features/listing/pagination'
import { ResultsSummary } from '@/features/listing/results-summary'
import { SortSelect } from '@/features/listing/sort-select'
import { ZoneSections } from '@/features/listing/zone-sections'
import { MunicipalityFactsPanel } from '@/features/municipalities/municipality-facts-panel'
import {
  ZoneJumpBar,
  ZoneTodayStrip,
} from '@/features/municipalities/zone-today-strip'
import { type Locale, toLocale } from '@/i18n/locale'
import { useLocale, useMessages } from '@/i18n/locale-context'
import { commonMessages } from '@/i18n/messages/common'
import { municipalityMessages } from '@/i18n/messages/municipalities'
import {
  filterBeaches,
  needsListControls,
  photoFirst,
  sortBeaches,
} from '@/lib/beach-filters'
import { pageLinks, pageUrlMeta } from '@/lib/canonical'
import { isFlagSeason } from '@/lib/coast-today'
import { validateMunicipalitySearch } from '@/lib/explorer-search'
import { parseImageFilename, pictureUrl } from '@/lib/images'
import { generateMunicipalitySchema } from '@/lib/schema'
import { beachToSlug } from '@/lib/slugs'
import {
  buildZoneToday,
  UnzonedHeadingMessages,
  zoneAnchorId,
} from '@/lib/zone-today'
import { groupBeachesByZone, shouldGroupByZone } from '@/lib/zones'

const fetchMunicipalityData = createServerFn({ method: 'GET' })
  .validator((data: { slug: string; locale: Locale }) => {
    if (typeof data.slug !== 'string' || !data.slug.trim()) {
      throw new Error('Invalid slug')
    }
    return { slug: data.slug.trim(), locale: toLocale(data.locale) }
  })
  .handler(async ({ data }) => {
    const { getAllTags, getBeachesByMunicipality, getMunicipalityBySlug } =
      await import('@/lib/db-data/beach-queries')
    const { localizeBeaches, localizeTags } =
      await import('@/lib/db-data/localize')
    const result = await getMunicipalityBySlug(data.slug)
    if (!result) return null

    const { municipality, index } = result
    const [beaches, tags] = await Promise.all([
      getBeachesByMunicipality(index),
      getAllTags(),
    ])

    const { countBlueFlag } = await import('@/lib/nav-builders')
    const blueFlagCount = countBlueFlag(beaches)

    const beachesWithPics = beaches.filter(
      (b): b is typeof b & { pictures: [string, ...string[]] } =>
        Array.isArray(b.pictures) && b.pictures.length > 0,
    )
    const bestBeach = beachesWithPics.sort(
      (a, b) =>
        (b.pictureQualityScore ?? 0) - (a.pictureQualityScore ?? 0) ||
        b.pictures.length - a.pictures.length,
    )[0]

    const heroImage = bestBeach
      ? pictureUrl(
          `${parseImageFilename(bestBeach.pictures[0]).baseName}.${parseImageFilename(bestBeach.pictures[0]).ext}`,
        )
      : pictureUrl('hero-municipios.png')

    return {
      municipality,
      beaches: localizeBeaches(beaches, data.locale),
      tags: localizeTags(tags, data.locale),
      blueFlagCount,
      slug: data.slug,
      heroImage,
      // Decided on the server so the reserved flag rows match after hydration
      expectsFlags: isFlagSeason(),
    }
  })

// La Manga was wrongly listed as a municipality; keep its indexed URL alive
const RETIRED_MUNICIPALITY_SLUGS: Record<string, string> = {
  'la-manga': 'san-javier',
}

// Photos that stay too dark under the default duotone
const LIFTED_HERO_SLUGS = new Set(['lorca', 'mazarron'])

export const Route = createFileRoute('/municipios/$slug')({
  validateSearch: validateMunicipalitySearch,
  notFoundComponent: NotFound,
  beforeLoad: ({ params }) => {
    const target = RETIRED_MUNICIPALITY_SLUGS[params.slug]
    if (target) {
      throw redirect({
        to: '/municipios/$slug',
        params: { slug: target },
        statusCode: 301,
      })
    }
  },
  loader: async ({ params, context }) => {
    const data = await fetchMunicipalityData({
      data: { slug: params.slug, locale: context.i18n.locale },
    })
    if (!data) throw notFound()
    return data
  },
  head: ({ loaderData, match }) => {
    const { locale } = match.context.i18n
    const { detail } = municipalityMessages[locale]
    if (!loaderData) {
      return { meta: [{ title: detail.notFoundTitle }] }
    }

    const { municipality, beaches, blueFlagCount, slug } = loaderData
    const schema = generateMunicipalitySchema(
      municipality,
      beaches.length,
      slug,
      locale,
    )

    return {
      meta: [
        { title: detail.documentTitle(municipality.name) },
        {
          name: 'description',
          content: detail.metaDescription(
            municipality.name,
            beaches.length,
            blueFlagCount,
          ),
        },
        ...pageUrlMeta(`/municipios/${slug}`, locale),
      ],
      links: pageLinks(`/municipios/${slug}`, locale),
      scripts: [
        {
          type: 'application/ld+json',
          children: JSON.stringify(schema),
        },
      ],
    }
  },
  component: MunicipalityPage,
})

const PAGE_SIZE = 15

function MunicipalityPage() {
  const {
    municipality,
    beaches,
    tags,
    blueFlagCount,
    heroImage,
    slug,
    expectsFlags,
  } = Route.useLoaderData()
  const { home, blueFlagUnit, index, detail } =
    useMessages(municipalityMessages)
  const { beachUnit } = useMessages(commonMessages)
  const locale = useLocale()
  const weatherData = useCardWeather(beaches)
  const flagData = useCardFlags(beaches)
  const filters = Route.useSearch()
  const navigate = useNavigate({ from: Route.fullPath })
  const sort = filters.sort ?? 'recomendados'
  // Kept from the first render: clearing the last filter must not remove the
  // button that has the focus
  const [openedWithControls] = useState(() =>
    needsListControls(beaches.length, filters),
  )
  const hasListControls =
    openedWithControls || needsListControls(beaches.length, filters)
  const sortedBeaches = useMemo(() => {
    const sorted = sortBeaches(filterBeaches(beaches, filters), sort)
    return sort === 'recomendados' ? photoFirst(sorted) : sorted
  }, [beaches, filters, sort])
  // Zone sections replace pagination: splitting a zone across pages hides it
  const groupedByZone = useMemo(() => shouldGroupByZone(beaches), [beaches])
  const totalPages = groupedByZone
    ? 1
    : Math.ceil(sortedBeaches.length / PAGE_SIZE)
  const currentPage = Math.min(filters.page ?? 1, totalPages || 1)
  const visibleBeaches = groupedByZone
    ? sortedBeaches
    : sortedBeaches.slice(
        (currentPage - 1) * PAGE_SIZE,
        currentPage * PAGE_SIZE,
      )
  // Every zone keeps its row while filtering, so the chips below stay put
  const zoneToday = useMemo(
    () =>
      groupedByZone
        ? buildZoneToday(
            {
              groups: groupBeachesByZone(beaches),
              weather: weatherData,
              flags: flagData,
              shownCodes: new Set(sortedBeaches.map(({ code }) => code)),
            },
            locale,
          )
        : undefined,
    [groupedByZone, beaches, sortedBeaches, weatherData, flagData, locale],
  )
  // The jump bar sits below the controls, so it can follow the filters
  const jumpRows = useMemo(
    () =>
      groupBeachesByZone(sortedBeaches).map(({ zone, beaches: members }) => ({
        anchorId: zoneAnchorId(zone?.id),
        name: zone?.name ?? UnzonedHeadingMessages[locale],
        beachCount: members.length,
      })),
    [sortedBeaches, locale],
  )
  const renderBeachCard = (beach: (typeof beaches)[number]) => (
    <BeachCard
      beach={beach}
      flag={flagData[beach.code]}
      municipality={municipality}
      showMunicipality={false}
      slug={beachToSlug(beach)}
      tags={tags}
      weather={weatherData[beach.code]}
    />
  )

  function handleFiltersChange(next: BeachSearchParams) {
    void navigate({
      search: (prev) => ({ ...next, sort: prev.sort, page: undefined }),
      resetScroll: false,
    })
  }

  function handleSortChange(nextSort: NonNullable<BeachSearchParams['sort']>) {
    void navigate({
      search: (prev) => ({
        ...prev,
        sort: nextSort === 'recomendados' ? undefined : nextSort,
        page: undefined,
      }),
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
      {/* Hero */}
      <PageHero
        backgroundAlt={detail.heroAlt(municipality.name)}
        backgroundImage={heroImage}
        breadcrumb={[
          { label: home, href: '/' },
          { label: index.breadcrumb, href: '/municipios' },
          { label: municipality.name },
        ]}
        tone={LIFTED_HERO_SLUGS.has(slug) ? 'lifted' : 'default'}
      >
        <h1 className="mb-4 text-3xl font-normal tracking-tight text-white sm:text-4xl">
          {detail.title(municipality.name)}
        </h1>
        <div className="flex flex-wrap gap-4 text-sm text-ocean-100">
          <span>
            <strong className="font-semibold text-white">
              {beaches.length}
            </strong>{' '}
            {beachUnit(beaches.length)}
          </span>
          {blueFlagCount > 0 && (
            <span>
              <strong className="font-semibold text-white">
                {blueFlagCount}
              </strong>{' '}
              {blueFlagUnit(blueFlagCount)}
            </span>
          )}
        </div>
      </PageHero>

      {/* Beach grid */}
      <div className="mx-auto max-w-7xl px-4 pt-8 pb-16 sm:px-6 sm:pt-12 sm:pb-20 lg:px-8">
        {beaches.length > 0 ? (
          <>
            {zoneToday && zoneToday.rows.length > 0 && (
              <ZoneTodayStrip
                expectsFlags={expectsFlags}
                municipalityName={municipality.name}
                today={zoneToday}
              />
            )}
            {hasListControls && (
              <>
                <ChipFilterBar
                  filters={filters}
                  onChange={handleFiltersChange}
                />
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                  <ResultsSummary
                    live
                    currentPage={currentPage}
                    totalItems={sortedBeaches.length}
                    totalPages={totalPages}
                  />
                  <SortSelect value={sort} onChange={handleSortChange} />
                </div>
              </>
            )}
            {sortedBeaches.length === 0 && (
              <EmptyState
                description={detail.noResultsDescription}
                title={detail.noResultsTitle}
              />
            )}
            {groupedByZone ? (
              // The jump bar sticks only while the zones are on screen
              <div>
                {jumpRows.length > 1 && <ZoneJumpBar rows={jumpRows} />}
                <ZoneSections
                  beaches={visibleBeaches}
                  renderBeach={renderBeachCard}
                />
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3 xl:gap-6">
                  {visibleBeaches.map((beach) => (
                    <Fragment key={beach.code}>
                      {renderBeachCard(beach)}
                    </Fragment>
                  ))}
                </div>
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={handlePageChange}
                />
              </>
            )}
          </>
        ) : (
          <EmptyState
            description={detail.noBeachesDescription}
            title={detail.noBeachesTitle}
          />
        )}

        {/* About the town, after the beaches it is not the reason to visit */}
        <div className="mt-16 sm:mt-20">
          <MunicipalityFactsPanel
            ineCode={municipality.id}
            name={municipality.name}
          />
        </div>

        <div className="mt-12 text-center">
          <Link
            className="inline-flex items-center gap-1.5 rounded-full border border-ocean-200 px-5 py-2.5 text-sm font-medium text-ocean-600 transition-colors hover:bg-ocean-50 hover:text-ocean-700 focus-visible:ring-2 focus-visible:ring-ocean-500 focus-visible:ring-offset-2 focus-visible:outline-none"
            to="/municipios"
          >
            {detail.back}
          </Link>
        </div>
      </div>
    </main>
  )
}
