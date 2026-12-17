import { createServerFn } from '@tanstack/react-start'

import type { Locale } from '@/i18n/locale'

import type { BeachCatalog } from './resolve-search'

import {
  parseLocaleInput,
  parseSearchInput,
  parseSlugInput,
} from './tool-input'

async function loadCatalog(): Promise<BeachCatalog> {
  const {
    getAllMunicipalities,
    getAllSeas,
    getAllServices,
    getAllActivities,
    getAllTags,
  } = await import('@/lib/db-data/beach-queries')
  const [municipalities, seas, services, activities, tags] = await Promise.all([
    getAllMunicipalities(),
    getAllSeas(),
    getAllServices(),
    getAllActivities(),
    getAllTags(),
  ])
  return { municipalities, seas, services, activities, tags }
}

/** The catalog an agent reads names from; resolving input keeps the Spanish one */
async function localizeCatalog(
  catalog: BeachCatalog,
  locale: Locale,
): Promise<BeachCatalog> {
  const { localizeActivities, localizeSeas, localizeServices, localizeTags } =
    await import('@/lib/db-data/localize')
  return {
    municipalities: catalog.municipalities,
    seas: localizeSeas(catalog.seas, locale),
    services: localizeServices(catalog.services, locale),
    activities: localizeActivities(catalog.activities, locale),
    tags: localizeTags(catalog.tags, locale),
  }
}

export const searchBeachesFn = createServerFn({ method: 'GET' })
  .validator((data: unknown) => ({
    ...parseSearchInput(data),
    locale: parseLocaleInput(data),
  }))
  .handler(async ({ data }) => {
    const [{ getAllBeaches }, { applyFiltersAndSort }, resolve, catalog] =
      await Promise.all([
        import('@/lib/db-data/beach-queries'),
        import('@/lib/beach-filters'),
        import('./resolve-search'),
        loadCatalog(),
      ])
    const { params, unresolved } = resolve.buildSearchParams(data, catalog)
    const beaches = applyFiltersAndSort(
      await getAllBeaches(),
      params,
      undefined,
      (id) => catalog.municipalities[id]?.name ?? '',
      undefined,
      data.locale,
    )
    const shownCatalog = await localizeCatalog(catalog, data.locale)

    return {
      total: beaches.length,
      results: beaches
        .slice(0, data.limit)
        .map((beach) =>
          resolve.summarizeBeach(beach, shownCatalog, data.locale),
        ),
      filters: params,
      unresolved,
    }
  })

export const getBeachFn = createServerFn({ method: 'GET' })
  .validator((data: unknown) => ({
    ...parseSlugInput(data),
    locale: parseLocaleInput(data),
  }))
  .handler(async ({ data }) => {
    const [
      { getBeachBySlug, getNearbyBeaches },
      { summarizeBeach },
      { stripDescriptionMarkdown },
      { beachToSlug },
      { localizeBeach },
      catalog,
    ] = await Promise.all([
      import('@/lib/db-data/beach-queries'),
      import('./resolve-search'),
      import('@/lib/description-markdown'),
      import('@/lib/slugs'),
      import('@/lib/db-data/localize'),
      loadCatalog(),
    ])
    const stored = await getBeachBySlug(data.slug)
    if (!stored) return null

    // Description, access and soil type come out in the page language
    const beach = localizeBeach(stored, data.locale)
    const [nearby, shownCatalog] = await Promise.all([
      getNearbyBeaches(beach.nearby),
      localizeCatalog(catalog, data.locale),
    ])
    return {
      ...summarizeBeach(beach, shownCatalog, data.locale),
      description: stripDescriptionMarkdown(beach.description),
      access: beach.access,
      soilType: beach.soilType,
      orientation: beach.orientation,
      waterQuality: beach.waterQuality,
      waterQualitySource: beach.waterQualitySource,
      bestSeason: beach.bestSeason,
      promenade: beach.promenade,
      nearby: nearby.map((item) => ({
        name: item.name,
        slug: beachToSlug(item),
      })),
    }
  })

export const getBeachWeatherFn = createServerFn({ method: 'GET' })
  .validator(parseSlugInput)
  .handler(async ({ data }) => {
    const [{ getBeachBySlug }, { fetchBeachForecast }, { getWaveLevel }] =
      await Promise.all([
        import('@/lib/db-data/beach-queries'),
        import('@/lib/beach-forecast'),
        import('@/lib/wave-level'),
      ])
    const beach = await getBeachBySlug(data.slug)
    if (!beach) return null

    const forecast = await fetchBeachForecast(beach)
    const waveHeight = forecast?.waves?.height

    return {
      beach: beach.name,
      source: forecast?.source ?? null,
      observedAt: forecast?.observedAt ?? null,
      current: forecast?.current ?? null,
      forecast: forecast?.days.slice(0, 3) ?? [],
      sea: forecast
        ? {
            waterTemp: forecast.waterTemp,
            waveHeight,
            waveLevel:
              waveHeight !== undefined ? getWaveLevel(waveHeight) : undefined,
            waveDirection: forecast.waves?.direction,
            waveExposure: forecast.waves?.exposure,
          }
        : null,
    }
  })
