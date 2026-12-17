import { describe, expect, it } from 'vitest'

import type { Beach, Municipality, Service } from '@/types/beach'

import { generateBeachSchema, generateMunicipalitySchema } from './schema'

const SAFETY_FACTS = [
  {
    '@type': 'LocationFeatureSpecification',
    name: 'Lifeguard',
    value: false,
  },
  {
    '@type': 'LocationFeatureSpecification',
    name: 'Dogs Allowed',
    value: false,
  },
]

describe('generateBeachSchema', () => {
  const mockMunicipality: Municipality = {
    name: 'Cartagena',
    id: '30016',
  }

  const mockServices: Service[] = [
    { id: 'parking', name: 'Parking', icon: 'parking' },
    { id: 'showers', name: 'Duchas', icon: 'showers' },
    { id: 'toilets', name: 'Aseos', icon: 'toilets' },
    { id: 'footwash', name: 'Lavapiés', icon: 'footwash' },
    { id: 'umbrellas', name: 'Sombrillas', icon: 'umbrellas' },
    { id: 'sunbeds', name: 'Hamacas', icon: 'sunbeds' },
    { id: 'chiringuito', name: 'Chiringuito', icon: 'restaurant' },
    { id: 'first-aid', name: 'Primeros Auxilios', icon: 'first-aid' },
    { id: 'wheelchair-ramp', name: 'Rampa Accesible', icon: 'wheelchair' },
  ]

  const mockBeach: Beach = {
    code: '575',
    name: 'Cala Abierta',
    municipality: 0,
    sea: 0,
    coordinates: [37.543778, -1.147912],
    soilType: 'Arena media y gris',
    nudist: false,
    promenade: false,
    anchorageZone: false,
    dogFriendly: false,
    lifeguard: false,
    services: [0, 1, 2],
    activities: [0, 1, 2],
    description: 'Una hermosa cala con arena gris.',
    access: 'Acceso por sendero.',
    nearby: [],
    orientation: 'southeast',
    instagramHashtag: '#CalaAbierta',
    recommendationScore: 0,
  }

  it('returns valid Schema.org structure with required fields', () => {
    const schema = generateBeachSchema(
      mockBeach,
      mockMunicipality,
      mockServices,
      'cala-abierta',
    )

    expect(schema['@context']).toBe('https://schema.org')
    expect(schema['@type']).toBe('Beach')
    expect(schema.name).toBe('Cala Abierta')
    expect(schema.description).toBe(
      'Cala Abierta: Una hermosa cala con arena gris.',
    )
    expect(schema.isAccessibleForFree).toBe(true)
  })

  it('generates correct geo coordinates', () => {
    const schema = generateBeachSchema(
      mockBeach,
      mockMunicipality,
      mockServices,
      'cala-abierta',
    )

    expect(schema.geo).toEqual({
      '@type': 'GeoCoordinates',
      latitude: 37.543778,
      longitude: -1.147912,
    })
  })

  it('generates correct postal address', () => {
    const schema = generateBeachSchema(
      mockBeach,
      mockMunicipality,
      mockServices,
      'cala-abierta',
    )

    expect(schema.address).toEqual({
      '@type': 'PostalAddress',
      addressLocality: 'Cartagena',
      addressRegion: 'Murcia',
      addressCountry: 'ES',
    })
  })

  it('maps services to amenityFeature names correctly', () => {
    const schema = generateBeachSchema(
      mockBeach,
      mockMunicipality,
      mockServices,
      'cala-abierta',
    )

    expect(schema.amenityFeature).toEqual([
      { '@type': 'LocationFeatureSpecification', name: 'Parking', value: true },
      { '@type': 'LocationFeatureSpecification', name: 'Shower', value: true },
      {
        '@type': 'LocationFeatureSpecification',
        name: 'Restroom',
        value: true,
      },
      ...SAFETY_FACTS,
    ])
  })

  it('handles all available service types', () => {
    const beachWithAllServices: Beach = {
      ...mockBeach,
      services: [0, 1, 2, 3, 4, 5, 6, 7, 8],
    }

    const schema = generateBeachSchema(
      beachWithAllServices,
      mockMunicipality,
      mockServices,
      'cala-abierta',
    )

    expect(schema.amenityFeature).toEqual([
      { '@type': 'LocationFeatureSpecification', name: 'Parking', value: true },
      { '@type': 'LocationFeatureSpecification', name: 'Shower', value: true },
      {
        '@type': 'LocationFeatureSpecification',
        name: 'Restroom',
        value: true,
      },
      {
        '@type': 'LocationFeatureSpecification',
        name: 'Foot Wash Station',
        value: true,
      },
      {
        '@type': 'LocationFeatureSpecification',
        name: 'Beach Umbrella Rental',
        value: true,
      },
      {
        '@type': 'LocationFeatureSpecification',
        name: 'Sunbed Rental',
        value: true,
      },
      {
        '@type': 'LocationFeatureSpecification',
        name: 'Restaurant',
        value: true,
      },
      {
        '@type': 'LocationFeatureSpecification',
        name: 'First Aid',
        value: true,
      },
      {
        '@type': 'LocationFeatureSpecification',
        name: 'Wheelchair Accessible',
        value: true,
      },
      ...SAFETY_FACTS,
    ])
  })

  it('uses the description when metaDescription is missing', () => {
    const schema = generateBeachSchema(
      mockBeach,
      mockMunicipality,
      mockServices,
      'cala-abierta',
    )

    expect(schema.description).toBe(
      'Cala Abierta: Una hermosa cala con arena gris.',
    )
  })

  it('strips description markdown in the fallback', () => {
    const beachWithMarkdown: Beach = {
      ...mockBeach,
      description: 'Una cala con **arena gris**.\n\n**Consejo:** trae agua.',
    }
    const schema = generateBeachSchema(
      beachWithMarkdown,
      mockMunicipality,
      mockServices,
      'cala-abierta',
    )

    expect(schema.description).toBe('Cala Abierta: Una cala con arena gris.')
  })

  it('prefers the hand-edited description over metaDescription', () => {
    const beachWithMetaDescription: Beach = {
      ...mockBeach,
      metaDescription: 'Meta description for SEO purposes.',
    }

    const schema = generateBeachSchema(
      beachWithMetaDescription,
      mockMunicipality,
      mockServices,
      'cala-abierta',
    )

    expect(schema.description).toBe(
      'Cala Abierta: Una hermosa cala con arena gris.',
    )
  })

  it('returns empty amenityFeature array when services array is empty', () => {
    const beachWithoutServices: Beach = {
      ...mockBeach,
      services: [],
    }

    const schema = generateBeachSchema(
      beachWithoutServices,
      mockMunicipality,
      mockServices,
      'cala-abierta',
    )

    expect(schema.amenityFeature).toEqual(SAFETY_FACTS)
  })

  it('filters out invalid service indices', () => {
    const beachWithInvalidIndices: Beach = {
      ...mockBeach,
      services: [0, 99, 1, 100],
    }

    const schema = generateBeachSchema(
      beachWithInvalidIndices,
      mockMunicipality,
      mockServices,
      'cala-abierta',
    )

    expect(schema.amenityFeature).toEqual([
      { '@type': 'LocationFeatureSpecification', name: 'Parking', value: true },
      { '@type': 'LocationFeatureSpecification', name: 'Shower', value: true },
      ...SAFETY_FACTS,
    ])
  })

  it('handles negative coordinates correctly', () => {
    const beachWithNegativeCoords: Beach = {
      ...mockBeach,
      coordinates: [-33.8688, 151.2093],
    }

    const schema = generateBeachSchema(
      beachWithNegativeCoords,
      mockMunicipality,
      mockServices,
      'cala-abierta',
    )

    expect(schema.geo.latitude).toBe(-33.8688)
    expect(schema.geo.longitude).toBe(151.2093)
  })

  it('preserves beach name exactly as provided', () => {
    const beachWithSpecialChars: Beach = {
      ...mockBeach,
      name: 'Playa de Cañón Águilas',
    }

    const schema = generateBeachSchema(
      beachWithSpecialChars,
      mockMunicipality,
      mockServices,
      'cala-abierta',
    )

    expect(schema.name).toBe('Playa de Cañón Águilas')
  })

  it('carries the street address and postal code when the beach has them', () => {
    const schema = generateBeachSchema(
      { ...mockBeach, address: 'Avenida de Bolnuevo', postalCode: '30877' },
      mockMunicipality,
      mockServices,
      'cala-abierta',
    )

    expect(schema.address).toEqual({
      '@type': 'PostalAddress',
      streetAddress: 'Avenida de Bolnuevo',
      postalCode: '30877',
      addressLocality: 'Cartagena',
      addressRegion: 'Murcia',
      addressCountry: 'ES',
    })
    expect(
      generateBeachSchema(mockBeach, mockMunicipality, mockServices, 'x')
        .address,
    ).not.toHaveProperty('streetAddress')
  })
})

describe('structured data per language', () => {
  const municipality: Municipality = { name: 'Cartagena', id: '30016' }
  const beach: Beach = {
    code: '575',
    name: 'Cala Abierta',
    municipality: 0,
    sea: 0,
    coordinates: [37.543778, -1.147912],
    soilType: 'Medium grey sand',
    nudist: false,
    promenade: false,
    anchorageZone: false,
    dogFriendly: false,
    lifeguard: false,
    services: [],
    activities: [],
    description: 'Cala Abierta is a cove with grey sand.',
    access: 'Access along a path.',
    nearby: [],
    orientation: 'southeast',
    instagramHashtag: '#CalaAbierta',
    recommendationScore: 0,
    certifications: ['blue-flag'],
    waterQuality: 'excellent',
  }

  it('declares Spanish and the unprefixed URL by default', () => {
    const schema = generateBeachSchema(beach, municipality, [], 'cala-abierta')
    expect(schema.inLanguage).toBe('es')
    expect(schema.url).toBe('https://www.playasmurcia.com/playas/cala-abierta')
    expect(schema.amenityFeature.map((feature) => feature.name)).toEqual(
      expect.arrayContaining(['Bandera Azul', 'Calidad del agua']),
    )
    expect(schema.amenityFeature.at(-1)?.value).toBe('Excelente')
  })

  it('declares English, the /en URL and English fact names', () => {
    const schema = generateBeachSchema(
      beach,
      municipality,
      [],
      'cala-abierta',
      'en',
    )
    expect(schema.inLanguage).toBe('en')
    expect(schema.url).toBe(
      'https://www.playasmurcia.com/en/beaches/cala-abierta',
    )
    expect(schema.description).toBe('Cala Abierta is a cove with grey sand.')
    expect(schema.amenityFeature.map((feature) => feature.name)).toEqual(
      expect.arrayContaining(['Blue Flag', 'Water quality']),
    )
    expect(schema.amenityFeature.at(-1)?.value).toBe('Excellent')
    expect(
      schema.amenityFeature.find((feature) => feature.name === 'Blue Flag')
        ?.value,
    ).toMatch(/^\d{4} season$/)
  })

  it('describes a municipality in each language', () => {
    expect(generateMunicipalitySchema(municipality, 12, 'cartagena')).toEqual(
      expect.objectContaining({
        description:
          'Descubre las 12 playas de Cartagena en la Región de Murcia.',
        url: 'https://www.playasmurcia.com/municipios/cartagena',
        inLanguage: 'es',
      }),
    )
    expect(
      generateMunicipalitySchema(municipality, 1, 'cartagena', 'en'),
    ).toEqual(
      expect.objectContaining({
        description: 'Discover the beach of Cartagena in the Region of Murcia.',
        url: 'https://www.playasmurcia.com/en/municipalities/cartagena',
        inLanguage: 'en',
      }),
    )
  })
})
