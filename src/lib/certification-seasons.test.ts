import { describe, expect, it } from 'vitest'

import {
  getCertificationSeasonYear,
  isCertificationSeasonOld,
} from './certification-seasons'

describe('getCertificationSeasonYear', () => {
  it('returns the 2026 season for the Blue Flag list', () => {
    expect(getCertificationSeasonYear('blue-flag')).toBe(2026)
  })

  it('returns the 2024 season for the Q de Calidad list', () => {
    expect(getCertificationSeasonYear('q-quality')).toBe(2024)
  })

  it('returns undefined when the award year is unknown', () => {
    expect(getCertificationSeasonYear('ecoplayas')).toBeUndefined()
  })
})

describe('isCertificationSeasonOld', () => {
  it('is false for the newest list on file', () => {
    expect(isCertificationSeasonOld('blue-flag')).toBe(false)
  })

  it('is true for a list older than the newest one', () => {
    expect(isCertificationSeasonOld('q-quality')).toBe(true)
  })

  it('is false when the year is unknown', () => {
    expect(isCertificationSeasonOld('ecoplayas')).toBe(false)
  })
})
