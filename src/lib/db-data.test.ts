import { aroundAll, describe, expect, it } from 'vitest'

import { runWithDbScope } from '@/db/request-scope'

import {
  beachToSlug,
  getAllBeaches,
  getAllMunicipalities,
  getAllServices,
  getBeachByCode,
  getBeachBySlug,
  getBeachWeatherTargets,
  getBeachesByMunicipality,
  getMunicipality,
  getMunicipalityBySlug,
  getNearbyBeaches,
  getRenamedBeachSlug,
  getService,
  municipalityToSlug,
} from './db-data/beach-queries'

aroundAll(async (runSuite) => {
  await runWithDbScope(runSuite)
})

describe('db-data module', () => {
  describe('getAllBeaches', () => {
    it('returns beaches array with data', async () => {
      const beaches = await getAllBeaches()

      expect(Array.isArray(beaches)).toBe(true)
      expect(beaches.length).toBeGreaterThan(0)
    })

    it('returns beaches with correct structure', async () => {
      const beaches = await getAllBeaches()
      const beach = beaches[0]

      expect(beach).toHaveProperty('code')
      expect(beach).toHaveProperty('name')
      expect(beach).toHaveProperty('municipality')
      expect(beach).toHaveProperty('sea')
      expect(beach).toHaveProperty('coordinates')
      expect(beach).toHaveProperty('soilType')
      expect(beach).toHaveProperty('description')
      expect(beach).toHaveProperty('services')
      expect(beach).toHaveProperty('activities')
      expect(Array.isArray(beach!.coordinates)).toBe(true)
      expect(beach!.coordinates).toHaveLength(2)
    })
  })

  describe('getBeachByCode', () => {
    it('finds beach by code', async () => {
      const beach = await getBeachByCode('575')

      expect(beach).toBeDefined()
      expect(beach?.code).toBe('575')
    })

    it('returns undefined for non-existent code', async () => {
      const beach = await getBeachByCode('999999')

      expect(beach).toBeUndefined()
    })
  })

  describe('getBeachWeatherTargets', () => {
    it('returns the stored location of known codes and drops unknown ones', async () => {
      const beach = await getBeachByCode('575')
      const targets = await getBeachWeatherTargets(['575', '999999'])

      expect(targets).toEqual([
        {
          code: '575',
          coordinates: beach?.coordinates,
          sea: beach?.sea,
          ...(beach?.aemetId && { aemetId: beach.aemetId }),
          ...(beach?.shoreBearing != null && {
            shoreBearing: beach.shoreBearing,
          }),
        },
      ])
    })

    it('returns nothing for an empty list', async () => {
      expect(await getBeachWeatherTargets([])).toEqual([])
    })
  })

  describe('getNearbyBeaches', () => {
    it('returns beaches in the order of its codes argument', async () => {
      const beach = await getBeachByCode('575')
      const codes = [...(beach?.nearby ?? [])]

      expect(codes.length).toBeGreaterThan(1)

      const nearby = await getNearbyBeaches(codes)
      const reversed = await getNearbyBeaches([...codes].reverse())

      expect(nearby.map((b) => b.code)).toEqual(codes)
      // Cala Cerrada lies about 90 m from Cala Abierta, the closest by far
      expect(nearby[0]?.name).toBe('Cala Cerrada')
      expect(reversed.map((b) => b.code)).toEqual([...codes].reverse())
    })

    it('skips codes that do not exist', async () => {
      const beach = await getBeachByCode('575')
      const codes = [...(beach?.nearby ?? [])]

      const nearby = await getNearbyBeaches(['999999', ...codes])

      expect(nearby.map((b) => b.code)).toEqual(codes)
    })

    it('returns an empty array for no codes', async () => {
      expect(await getNearbyBeaches([])).toEqual([])
    })
  })

  describe('beachToSlug', () => {
    it('converts to lowercase and replaces spaces', () => {
      const slug = beachToSlug({
        code: '1',
        name: 'PLAYA GRANDE',
        municipality: 0,
        sea: 0,
        coordinates: [0, 0],
        soilType: 'Arena',
        nudist: false,
        promenade: false,
        anchorageZone: false,
        dogFriendly: false,
        lifeguard: false,
        services: [],
        activities: [],
        description: '',
        access: '',
        nearby: [],
        orientation: '',
        instagramHashtag: '',
        recommendationScore: 0,
      })

      expect(slug).toBe('playa-grande')
    })

    it('removes accents and diacritics', () => {
      const slug = beachToSlug({
        code: '1',
        name: 'Playa de Cañón Águilas',
        municipality: 0,
        sea: 0,
        coordinates: [0, 0],
        soilType: 'Arena',
        nudist: false,
        promenade: false,
        anchorageZone: false,
        dogFriendly: false,
        lifeguard: false,
        services: [],
        activities: [],
        description: '',
        access: '',
        nearby: [],
        orientation: '',
        instagramHashtag: '',
        recommendationScore: 0,
      })

      expect(slug).toBe('playa-de-canon-aguilas')
    })
  })

  describe('getBeachBySlug', () => {
    it('finds beach by normalized slug', async () => {
      const beach = await getBeachBySlug('cala-abierta')

      expect(beach).toBeDefined()
      expect(beach?.name).toBe('Cala Abierta')
    })

    it('maps retired slugs with parentheses to the current slug', async () => {
      expect(await getRenamedBeachSlug('cala-tunez-(cala-cuna)')).toBe(
        'cala-tunez-cala-cuna',
      )
      expect(await getBeachBySlug('cala-tunez-cala-cuna')).toBeDefined()
      expect(await getRenamedBeachSlug('cala-abierta')).toBeUndefined()
    })

    it('returns undefined for non-existent slug', async () => {
      const beach = await getBeachBySlug('non-existent-beach')

      expect(beach).toBeUndefined()
    })

    it('slug lookup is consistent with beachToSlug', async () => {
      const beaches = await getAllBeaches()
      const testBeach = beaches[0]!
      const slug = beachToSlug(testBeach)
      const foundBeach = await getBeachBySlug(slug)

      expect(foundBeach).toBeDefined()
      expect(foundBeach?.code).toBe(testBeach.code)
    })
  })

  describe('getMunicipality', () => {
    it('returns correct municipality by index', async () => {
      const municipality = await getMunicipality(0)

      expect(municipality).toBeDefined()
      expect(municipality.name).toBe('Cartagena')
      expect(municipality.id).toBe('30016')
    })

    it('returns correct municipality for different indices', async () => {
      const municipality1 = await getMunicipality(1)
      const municipality2 = await getMunicipality(2)

      expect(municipality1.name).toBe('Lorca')
      expect(municipality2.name).toBe('Águilas')
    })

    it('returns municipality with correct structure', async () => {
      const municipality = await getMunicipality(0)

      expect(municipality).toHaveProperty('name')
      expect(municipality).toHaveProperty('id')
      expect(typeof municipality.name).toBe('string')
      expect(typeof municipality.id).toBe('string')
    })
  })

  describe('getService', () => {
    it('returns correct service by index', async () => {
      const service = await getService(0)

      expect(service).toBeDefined()
      expect(service.id).toBe('parking')
      expect(service.name).toBe('Parking')
    })

    it('returns correct service for different indices', async () => {
      const service1 = await getService(1)
      const service2 = await getService(2)

      expect(service1.id).toBe('showers')
      expect(service2.id).toBe('toilets')
    })

    it('returns service with correct structure', async () => {
      const service = await getService(0)

      expect(service).toHaveProperty('id')
      expect(service).toHaveProperty('name')
      expect(service).toHaveProperty('icon')
      expect(typeof service.id).toBe('string')
      expect(typeof service.name).toBe('string')
      expect(typeof service.icon).toBe('string')
    })
  })

  describe('getAllMunicipalities', () => {
    it('returns all municipalities', async () => {
      const municipalities = await getAllMunicipalities()

      expect(Array.isArray(municipalities)).toBe(true)
      expect(municipalities.length).toBeGreaterThan(0)
    })
  })

  describe('getAllServices', () => {
    it('returns all services', async () => {
      const services = await getAllServices()

      expect(Array.isArray(services)).toBe(true)
      expect(services.length).toBeGreaterThan(0)
    })
  })

  describe('municipalityToSlug', () => {
    it('converts name to lowercase slug with hyphens', () => {
      const slug = municipalityToSlug({
        name: 'San Pedro del Pinatar',
        id: '30031',
      })
      expect(slug).toBe('san-pedro-del-pinatar')
    })

    it('removes accents and diacritics', () => {
      const slug = municipalityToSlug({ name: 'Águilas', id: '30003' })
      expect(slug).toBe('aguilas')
    })

    it('handles already lowercase names', () => {
      const slug = municipalityToSlug({ name: 'Cartagena', id: '30016' })
      expect(slug).toBe('cartagena')
    })
  })

  describe('getMunicipalityBySlug', () => {
    it('finds municipality by slug', async () => {
      const result = await getMunicipalityBySlug('cartagena')
      expect(result).toBeDefined()
      expect(result?.municipality.name).toBe('Cartagena')
      expect(result?.index).toBe(0)
    })

    it('finds municipality with accented name by slug', async () => {
      const result = await getMunicipalityBySlug('aguilas')
      expect(result).toBeDefined()
      expect(result?.municipality.name).toBe('Águilas')
    })

    it('returns undefined for non-existent slug', async () => {
      const result = await getMunicipalityBySlug('non-existent-municipality')
      expect(result).toBeUndefined()
    })

    it('slug lookup is consistent with municipalityToSlug', async () => {
      const municipalities = await getAllMunicipalities()
      const testMunicipality = municipalities[0]!
      const slug = municipalityToSlug(testMunicipality)
      const result = await getMunicipalityBySlug(slug)
      expect(result).toBeDefined()
      expect(result?.municipality.id).toBe(testMunicipality.id)
    })
  })

  describe('getBeachesByMunicipality', () => {
    it('returns beaches for a given municipality index', async () => {
      const beaches = await getBeachesByMunicipality(0)
      expect(Array.isArray(beaches)).toBe(true)
      expect(beaches.length).toBeGreaterThan(0)
      for (const beach of beaches) {
        expect(beach.municipality).toBe(0)
      }
    })

    it('returns empty array for municipality with no beaches', async () => {
      const beaches = await getBeachesByMunicipality(999)
      expect(beaches).toEqual([])
    })

    it('returns beaches that only belong to the requested municipality', async () => {
      const beaches = await getBeachesByMunicipality(2)
      for (const beach of beaches) {
        expect(beach.municipality).toBe(2)
      }
    })

    it('total beaches across all municipalities equals total beaches count', async () => {
      const allBeaches = await getAllBeaches()
      const municipalities = await getAllMunicipalities()
      let totalFromMunicipalities = 0
      for (let i = 0; i < municipalities.length; i++) {
        const municipalityBeaches = await getBeachesByMunicipality(i)
        totalFromMunicipalities += municipalityBeaches.length
      }
      expect(totalFromMunicipalities).toBe(allBeaches.length)
    })
  })

  describe('data consistency with JSON source', () => {
    it('returns the same number of beaches as JSON', async () => {
      const jsonBeaches = (await import('../../data/beaches.json')).default
      const dbBeaches = await getAllBeaches()

      expect(dbBeaches.length).toBe(jsonBeaches.length)
    })

    it('returns the same beach data for a known beach', async () => {
      const jsonBeaches = (await import('../../data/beaches.json')).default
      const jsonBeach = jsonBeaches.find(
        (b: { code: string }) => b.code === '575',
      )
      const dbBeach = await getBeachByCode('575')

      expect(dbBeach).toBeDefined()
      expect(dbBeach?.name).toBe(jsonBeach?.name)
      expect(dbBeach?.code).toBe(jsonBeach?.code)
      expect(dbBeach?.municipality).toBe(jsonBeach?.municipality)
      expect(dbBeach?.sea).toBe(jsonBeach?.sea)
      expect(dbBeach?.soilType).toBe(jsonBeach?.soilType)
      expect(dbBeach?.nudist).toBe(jsonBeach?.nudist)
      expect(dbBeach?.dogFriendly).toBe(jsonBeach?.dogFriendly)
      expect(dbBeach?.lifeguard).toBe(jsonBeach?.lifeguard)
      expect(dbBeach?.coordinates[0]).toBeCloseTo(jsonBeach!.coordinates[0]!, 4)
      expect(dbBeach?.coordinates[1]).toBeCloseTo(jsonBeach!.coordinates[1]!, 4)
    })

    it('stores the zone of every beach, and none for unresolved ones', async () => {
      const jsonBeaches = (await import('../../data/beaches.json')).default as {
        code: string
        zone?: string
      }[]
      const dbBeaches = await getAllBeaches()
      const dbZones = new Map(dbBeaches.map((b) => [b.code, b.zone]))

      for (const jsonBeach of jsonBeaches) {
        expect(dbZones.get(jsonBeach.code), jsonBeach.code).toBe(jsonBeach.zone)
      }
      expect((await getBeachByCode('590'))?.zone).toBe('calblanque')
      expect((await getBeachByCode('528'))?.zone).toBeUndefined()
    })

    it('municipalities match between JSON and DB', async () => {
      const jsonMunicipalities = (
        await import('../../data/municipalities.json')
      ).default
      const dbMunicipalities = await getAllMunicipalities()

      expect(dbMunicipalities.length).toBe(jsonMunicipalities.length)
      for (let i = 0; i < jsonMunicipalities.length; i++) {
        expect(dbMunicipalities[i]!.name).toBe(jsonMunicipalities[i]!.name)
        expect(dbMunicipalities[i]!.id).toBe(jsonMunicipalities[i]!.id)
      }
    })

    it('services match between JSON and DB', async () => {
      const jsonServices = (await import('../../data/services.json')).default
      const dbServices = await getAllServices()

      expect(dbServices.length).toBe(jsonServices.length)
      for (let i = 0; i < jsonServices.length; i++) {
        expect(dbServices[i]!.id).toBe(jsonServices[i]!.id)
        expect(dbServices[i]!.name).toBe(jsonServices[i]!.name)
        expect(dbServices[i]!.icon).toBe(jsonServices[i]!.icon)
      }
    })
  })
})
