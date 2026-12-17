import { describe, expect, it } from 'vitest'

import { formatWaveHeight, getWaveLevel, WaveLevelMessages } from './wave-level'

describe('getWaveLevel', () => {
  it('returns bajo below 0.5 m', () => {
    expect(getWaveLevel(0)).toBe('bajo')
    expect(getWaveLevel(0.49)).toBe('bajo')
  })

  it('returns moderado from 0.5 m up to 1.25 m', () => {
    expect(getWaveLevel(0.5)).toBe('moderado')
    expect(getWaveLevel(1.24)).toBe('moderado')
  })

  it('returns alto from 1.25 m', () => {
    expect(getWaveLevel(1.25)).toBe('alto')
    expect(getWaveLevel(3)).toBe('alto')
  })
})

describe('formatWaveHeight', () => {
  it('uses one decimal and a decimal comma', () => {
    expect(formatWaveHeight(0.42)).toBe('0,4')
    expect(formatWaveHeight(1)).toBe('1,0')
    expect(formatWaveHeight(1.25)).toBe('1,3')
  })
})

describe('wave text in English', () => {
  it('keeps the decimal point', () => {
    expect(formatWaveHeight(0.42, 'en')).toBe('0.4')
    expect(formatWaveHeight(1, 'en')).toBe('1.0')
  })

  it('has a label for every level in both languages', () => {
    expect(WaveLevelMessages.es[getWaveLevel(0.2)]).toBe('bajo')
    expect(WaveLevelMessages.en[getWaveLevel(0.2)]).toBe('low')
    expect(WaveLevelMessages.en[getWaveLevel(1)]).toBe('moderate')
    expect(WaveLevelMessages.en[getWaveLevel(2)]).toBe('high')
  })
})
