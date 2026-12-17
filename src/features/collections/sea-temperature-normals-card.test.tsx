import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import type { SeaTemperatureNormals } from '@/lib/sea-temperature-normals'

import { LocaleProvider } from '@/i18n/locale-context'

import { SeaTemperatureNormalsCard } from './sea-temperature-normals-card'

const normals: SeaTemperatureNormals = {
  source: 'E.U. Copernicus Marine Service Information',
  sourceUrl: 'https://doi.org/10.48670/moi-00173',
  period: { from: 1991, to: 2020 },
  months: [
    14.8, 14.3, 14.8, 16.1, 18.5, 21.9, 24.9, 26.3, 24.7, 21.8, 18.6, 16,
  ],
}

describe('SeaTemperatureNormalsCard', () => {
  it('lists the twelve months with their mean temperature', () => {
    render(<SeaTemperatureNormalsCard normals={normals} />)

    const card = screen.getByRole('region', {
      name: 'Temperatura del mar por meses',
    })
    expect(within(card).getAllByRole('term')).toHaveLength(12)
    expect(within(card).getByText('agosto')).toBeTruthy()
    expect(within(card).getByText('26,3 °C')).toBeTruthy()
    expect(within(card).getByText('16,0 °C')).toBeTruthy()
  })

  it('cites the period and links the source', () => {
    render(<SeaTemperatureNormalsCard normals={normals} />)

    expect(screen.getByText(/Media de 1991 a 2020/)).toBeTruthy()
    const link = screen.getByRole('link', {
      name: 'E.U. Copernicus Marine Service Information',
    })
    expect(link.getAttribute('href')).toBe('https://doi.org/10.48670/moi-00173')
  })

  it('renders in English', () => {
    render(
      <LocaleProvider locale="en">
        <SeaTemperatureNormalsCard normals={normals} />
      </LocaleProvider>,
    )

    const card = screen.getByRole('region', {
      name: 'Sea temperature by month',
    })
    expect(within(card).getByText('August')).toBeTruthy()
    expect(within(card).getByText('26.3 °C')).toBeTruthy()
    expect(screen.getByText(/Average from 1991 to 2020/)).toBeTruthy()
  })
})
