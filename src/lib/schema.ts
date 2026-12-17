import type { Beach, Municipality, Service } from '@/types/beach'

import { DEFAULT_LOCALE, type Locale } from '@/i18n/locale'
import { beachMessages } from '@/i18n/messages/beach'

import { getBeachSummary } from './beach-summary'
import { canonicalUrl } from './canonical'
import { getCertificationSeasonYear } from './certification-seasons'
import { parseImageFilename, pictureUrl } from './images'
import { WaterQualityStyleMessages } from './status-styles'

export type MunicipalitySchema = {
  '@context': 'https://schema.org'
  '@type': 'Place'
  name: string
  description: string
  address: PostalAddress
  url: string
  inLanguage: Locale
}

type GeoCoordinates = {
  '@type': 'GeoCoordinates'
  latitude: number
  longitude: number
}

type PostalAddress = {
  '@type': 'PostalAddress'
  streetAddress?: string
  postalCode?: string
  addressLocality: string
  addressRegion: string
  addressCountry: string
}

type LocationFeatureSpecification = {
  '@type': 'LocationFeatureSpecification'
  name: string
  value: boolean | string
}

export type BeachSchema = {
  '@context': 'https://schema.org'
  '@type': 'Beach'
  name: string
  description: string
  url: string
  inLanguage: Locale
  geo: GeoCoordinates
  address: PostalAddress
  amenityFeature: LocationFeatureSpecification[]
  isAccessibleForFree: boolean
  image?: string
}

const SERVICE_TO_AMENITY: Record<string, string> = {
  parking: 'Parking',
  showers: 'Shower',
  toilets: 'Restroom',
  footwash: 'Foot Wash Station',
  umbrellas: 'Beach Umbrella Rental',
  sunbeds: 'Sunbed Rental',
  chiringuito: 'Restaurant',
  'first-aid': 'First Aid',
  'wheelchair-ramp': 'Wheelchair Accessible',
  'assisted-bathing': 'Assisted Bathing',
}

function mapServicesToAmenities(
  serviceIndices: number[],
  services: Service[],
): LocationFeatureSpecification[] {
  return serviceIndices.flatMap((index) => {
    const service = services.at(index)
    const amenityName = service && SERVICE_TO_AMENITY[service.id]
    if (!amenityName) return []
    return [
      {
        '@type': 'LocationFeatureSpecification' as const,
        name: amenityName,
        value: true,
      },
    ]
  })
}

function mapSafetyFacts(beach: Beach): LocationFeatureSpecification[] {
  return [
    { name: 'Lifeguard', value: beach.lifeguard },
    { name: 'Dogs Allowed', value: beach.dogFriendly },
  ].map((fact) => ({
    '@type': 'LocationFeatureSpecification' as const,
    ...fact,
  }))
}

function mapOfficialFacts(
  beach: Beach,
  locale: Locale,
): LocationFeatureSpecification[] {
  const messages = beachMessages[locale]
  const certifications = (beach.certifications ?? []).map((certification) => {
    const year = getCertificationSeasonYear(certification)
    return {
      '@type': 'LocationFeatureSpecification' as const,
      name: messages.certifications.names[certification],
      value: year === undefined ? true : messages.certifications.season(year),
    }
  })
  return beach.waterQuality
    ? [
        ...certifications,
        {
          '@type': 'LocationFeatureSpecification' as const,
          name: messages.schema.waterQuality,
          value: WaterQualityStyleMessages[locale][beach.waterQuality].label,
        },
      ]
    : certifications
}

export function generateMunicipalitySchema(
  municipality: Municipality,
  beachCount: number,
  slug: string,
  locale: Locale = DEFAULT_LOCALE,
): MunicipalitySchema {
  return {
    '@context': 'https://schema.org',
    '@type': 'Place',
    name: municipality.name,
    description: beachMessages[locale].schema.municipalityDescription(
      municipality.name,
      beachCount,
    ),
    address: {
      '@type': 'PostalAddress',
      addressLocality: municipality.name,
      addressRegion: 'Murcia',
      addressCountry: 'ES',
    },
    url: canonicalUrl(`/municipios/${slug}`, locale),
    inLanguage: locale,
  }
}

export function generateBeachSchema(
  beach: Beach,
  municipality: Municipality,
  services: Service[],
  slug: string,
  locale: Locale = DEFAULT_LOCALE,
): BeachSchema {
  const pictures = beach.pictures ?? []
  const cover = pictures.at(0)
  const firstImage = cover
    ? pictureUrl(
        `${parseImageFilename(cover).baseName}.${parseImageFilename(cover).ext}`,
      )
    : undefined

  return {
    '@context': 'https://schema.org',
    '@type': 'Beach',
    name: beach.name,
    description: getBeachSummary(beach.name, beach.description),
    url: canonicalUrl(`/playas/${slug}`, locale),
    inLanguage: locale,
    geo: {
      '@type': 'GeoCoordinates',
      latitude: beach.coordinates[0],
      longitude: beach.coordinates[1],
    },
    address: {
      '@type': 'PostalAddress',
      ...(beach.address && { streetAddress: beach.address }),
      ...(beach.postalCode && { postalCode: beach.postalCode }),
      addressLocality: municipality.name,
      addressRegion: 'Murcia',
      addressCountry: 'ES',
    },
    amenityFeature: [
      ...mapServicesToAmenities(beach.services, services),
      ...mapSafetyFacts(beach),
      ...mapOfficialFacts(beach, locale),
    ],
    isAccessibleForFree: true,
    ...(firstImage && { image: firstImage }),
  }
}
