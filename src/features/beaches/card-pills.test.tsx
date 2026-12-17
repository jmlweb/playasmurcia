import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import type { CardWeather } from '@/lib/open-meteo'

import { LocaleProvider } from '@/i18n/locale-context'

import { FlagPill, WeatherPill } from './card-pills'

const weather: CardWeather = {
  temp: 21,
  icon: 'sunny',
  windSpeed: 14,
  windDirection: 'SO',
}

describe('card pills', () => {
  it('shows the wind and the flag in Spanish by default', () => {
    render(
      <>
        <WeatherPill weather={weather} />
        <FlagPill flag="AMARILLA" />
      </>,
    )

    expect(
      screen.getByLabelText('Viento 14 kilómetros por hora, dirección SO')
        .textContent,
    ).toBe('14 km/h SO')
    expect(screen.getByText('Bandera amarilla')).toBeTruthy()
  })

  it('translates the wind direction and the flag into English', () => {
    render(
      <LocaleProvider locale="en">
        <WeatherPill weather={weather} />
        <FlagPill flag="AMARILLA" />
      </LocaleProvider>,
    )

    expect(
      screen.getByLabelText('Wind 14 kilometres per hour, from the southwest')
        .textContent,
    ).toBe('14 km/h SW')
    expect(screen.getByText('Yellow flag')).toBeTruthy()
  })

  it('shows no pill for a beach without a flag', () => {
    const { container } = render(<FlagPill flag="SIN BANDERA" />)

    expect(container.firstChild).toBeNull()
  })
})
