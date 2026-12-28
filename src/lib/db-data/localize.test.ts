import { describe, expect, it } from 'vitest'

import type { Beach } from '@/types/beach'

import {
  ACTIVITY_NAMES_EN,
  SEA_NAMES_EN,
  SERVICE_NAMES_EN,
  SOIL_TYPES_EN,
  TAG_NAMES_EN,
} from '@/i18n/messages/catalog'

import activities from '../../../data/activities.json'
import beaches from '../../../data/beaches.json'
import seas from '../../../data/seas.json'
import services from '../../../data/services.json'
import tags from '../../../data/tags.json'
import {
  localizeBeach,
  localizeSeas,
  localizeServices,
  localizeTags,
} from './localize'

const beach = {
  code: '575',
  name: 'Cala Abierta',
  soilType: 'Arena media y gris',
  description: 'Texto en español.',
  access: 'Acceso en español.',
  seoKeywords: ['cala abierta cartagena'],
  metaDescription: 'Meta en español',
} as Beach

describe('localizeBeach', () => {
  it('returns the same beach in Spanish', () => {
    expect(localizeBeach(beach, 'es')).toBe(beach)
  })

  it('overlays the English copy and soil type, keeping the name', () => {
    const english = localizeBeach(beach, 'en')
    expect(english.name).toBe('Cala Abierta')
    expect(english.soilType).toBe('Medium grey sand')
    expect(english.description).toContain('Cala Abierta')
    expect(english.description).not.toBe(beach.description)
    expect(english.access).not.toBe(beach.access)
  })

  it('drops the Spanish-only meta fields in English', () => {
    const english = localizeBeach(beach, 'en')
    expect(english.seoKeywords).toBeUndefined()
    expect(english.metaDescription).toBeUndefined()
  })

  it('keeps the Spanish text of a beach without a translation', () => {
    const unknown = { ...beach, code: 'no-such-code' }
    expect(localizeBeach(unknown, 'en').description).toBe(beach.description)
  })

  it('passes undefined through', () => {
    expect(localizeBeach(undefined, 'en')).toBeUndefined()
  })
})

describe('catalog names', () => {
  it('translates names by id and leaves Spanish untouched', () => {
    const [first] = tags
    expect(localizeTags([first!], 'en')[0]!.name).toBe('Fine sand')
    expect(localizeTags([first!], 'es')[0]!.name).toBe('Arena fina')
    expect(localizeSeas(seas, 'en').map((sea) => sea.name)).toEqual([
      'Mediterranean Sea',
      'Mar Menor',
    ])
    expect(localizeServices(services, 'en')[3]!.name).toBe('Foot showers')
  })

  it('has an English name for every catalog row and soil type in the data', () => {
    const missing = [
      ...tags.filter((tag) => !Object.hasOwn(TAG_NAMES_EN, tag.id)),
      ...services.filter((item) => !Object.hasOwn(SERVICE_NAMES_EN, item.id)),
      ...activities.filter(
        (item) => !Object.hasOwn(ACTIVITY_NAMES_EN, item.id),
      ),
      ...seas.filter((sea) => !Object.hasOwn(SEA_NAMES_EN, sea.name)),
    ].map((item) => item.name)
    const missingSoil = [
      ...new Set(beaches.map((item) => item.soilType)),
    ].filter((soil) => !Object.hasOwn(SOIL_TYPES_EN, soil))
    expect([...missing, ...missingSoil]).toEqual([])
  })
})
