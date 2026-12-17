import { describe, expect, it } from 'vitest'

import { UNKNOWN_SKY_DESCRIPTION, WmoDescriptions } from './open-meteo'
import {
  formatCompassAbbreviation,
  translateSkyDescription,
  translateWavesDescription,
} from './weather-text'

describe('translateSkyDescription', () => {
  it('returns the Spanish text unchanged by default', () => {
    expect(translateSkyDescription('Poco nuboso')).toBe('Poco nuboso')
    expect(translateSkyDescription('Poco nuboso', 'es')).toBe('Poco nuboso')
  })

  it('has an English phrase for every WMO description', () => {
    const descriptions = [
      ...Object.values(WmoDescriptions).map(({ description }) => description),
      UNKNOWN_SKY_DESCRIPTION,
    ]
    for (const description of descriptions) {
      expect(translateSkyDescription(description, 'en'), description).not.toBe(
        description,
      )
    }
  })

  it('translates WMO descriptions', () => {
    expect(translateSkyDescription('Despejado', 'en')).toBe('Clear')
    expect(translateSkyDescription('Intervalos nubosos', 'en')).toBe(
      'Partly cloudy',
    )
    expect(translateSkyDescription('Tormenta fuerte con granizo', 'en')).toBe(
      'Severe thunderstorm with hail',
    )
  })

  it('translates the AEMET sky states and keeps their lower case', () => {
    expect(translateSkyDescription('muy nuboso', 'en')).toBe('very cloudy')
    expect(translateSkyDescription('muy nuboso con lluvia', 'en')).toBe(
      'very cloudy with rain',
    )
    expect(translateSkyDescription('nuboso', 'en')).toBe('cloudy')
    expect(translateSkyDescription('despejado', 'en')).toBe('clear')
    expect(translateSkyDescription('Nuboso', 'en')).toBe('Cloudy')
  })

  it('returns an unknown phrase as it came', () => {
    expect(translateSkyDescription('calor agradable', 'en')).toBe(
      'calor agradable',
    )
    expect(translateSkyDescription('', 'en')).toBe('')
    expect(translateSkyDescription('constructor', 'en')).toBe('constructor')
  })
})

describe('translateWavesDescription', () => {
  it('translates the three AEMET wave grades', () => {
    expect(translateWavesDescription('Débil', 'en')).toBe('Slight')
    expect(translateWavesDescription('moderado', 'en')).toBe('moderate')
    expect(translateWavesDescription('Fuerte', 'en')).toBe('Rough')
  })

  it('keeps Spanish by default and unknown text as it came', () => {
    expect(translateWavesDescription('Débil')).toBe('Débil')
    expect(translateWavesDescription('suave', 'en')).toBe('suave')
  })
})

describe('formatCompassAbbreviation', () => {
  it('keeps the Spanish abbreviations by default', () => {
    expect(formatCompassAbbreviation('SO')).toBe('SO')
    expect(formatCompassAbbreviation('O', 'es')).toBe('O')
  })

  it('uses W for west in English', () => {
    expect(formatCompassAbbreviation('SO', 'en')).toBe('SW')
    expect(formatCompassAbbreviation('O', 'en')).toBe('W')
    expect(formatCompassAbbreviation('NO', 'en')).toBe('NW')
    expect(formatCompassAbbreviation('NE', 'en')).toBe('NE')
  })
})
