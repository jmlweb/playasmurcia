import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import type { BeachFlag } from '@/lib/beach-status-112'
import type { CardWeather } from '@/lib/open-meteo'

import { LocaleProvider } from '@/i18n/locale-context'

import { BeachConditions } from './beach-conditions'
import { useBeachWaveHeight } from './use-beach-waves'
import { useCardFlags } from './use-card-flags'
import { useCardWeather } from './use-card-weather'

vi.mock('./use-beach-waves', () => ({ useBeachWaveHeight: vi.fn() }))
vi.mock('./use-card-flags', () => ({ useCardFlags: vi.fn() }))
vi.mock('./use-card-weather', () => ({ useCardWeather: vi.fn() }))

const code = 'CT-1'

const mockConditions = ({
  weather = {},
  flags = {},
  waveHeight,
}: {
  weather?: Record<string, CardWeather>
  flags?: Record<string, BeachFlag>
  waveHeight?: number
}) => {
  vi.mocked(useCardWeather).mockReturnValue(weather)
  vi.mocked(useCardFlags).mockReturnValue(flags)
  vi.mocked(useBeachWaveHeight).mockReturnValue(waveHeight)
}

const renderConditions = (hasOpenSeaWaves = true) =>
  render(<BeachConditions beachCode={code} hasOpenSeaWaves={hasOpenSeaWaves} />)

describe('BeachConditions', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('shows every available fact with its sources', () => {
    mockConditions({
      weather: {
        [code]: {
          temp: 19,
          icon: 'sunny',
          windSpeed: 12,
          windDirection: 'NE',
        },
      },
      flags: { [code]: 'VERDE' },
      waveHeight: 0.42,
    })
    renderConditions()

    expect(screen.getByText('19°')).toBeTruthy()
    expect(screen.getByText('Viento 12 km/h Noreste')).toBeTruthy()
    expect(screen.getByText('Oleaje hoy 0,4 m')).toBeTruthy()
    expect(screen.getByText('Bandera verde')).toBeTruthy()
  })

  it('shows nothing when no source has data', () => {
    mockConditions({})
    renderConditions()

    expect(screen.queryByRole('list')).toBeNull()
  })

  it('shows a flag on its own', () => {
    mockConditions({ flags: { [code]: 'ROJA' } })
    renderConditions()

    expect(screen.getByText('Bandera roja')).toBeTruthy()
  })

  it('does not request waves for the Mar Menor', () => {
    mockConditions({})
    renderConditions(false)

    expect(useBeachWaveHeight).toHaveBeenCalledWith(code, false)
  })
})

describe('BeachConditions in English', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('translates the wind, the waves and the flag', () => {
    mockConditions({
      weather: {
        [code]: {
          temp: 19,
          icon: 'sunny',
          windSpeed: 12,
          windDirection: 'SO',
        },
      },
      flags: { [code]: 'VERDE' },
      waveHeight: 0.42,
    })
    render(
      <LocaleProvider locale="en">
        <BeachConditions hasOpenSeaWaves beachCode={code} />
      </LocaleProvider>,
    )

    expect(screen.getByRole('list', { name: 'Conditions now' })).toBeTruthy()
    expect(screen.getByText('Wind 12 km/h Southwest')).toBeTruthy()
    expect(screen.getByText('Waves today 0.4 m')).toBeTruthy()
    expect(screen.getByText('Green flag')).toBeTruthy()
  })
})
