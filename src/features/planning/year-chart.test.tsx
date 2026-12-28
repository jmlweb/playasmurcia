import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import type { ClimateStation } from '@/lib/climate-normals'
import type { MonthRow } from '@/lib/when-to-go'

import { LocaleProvider } from '@/i18n/locale-context'

import { YearChart } from './year-chart'

const flat = (value: number) => Array.from({ length: 12 }, () => value)

const stations: ClimateStation[] = [
  {
    id: 'A',
    name: 'San Javier Aeropuerto',
    area: 'Mar Menor',
    maxTemperature: flat(20),
    minTemperature: flat(10),
    rainDays: flat(2),
    sunHours: flat(8),
  },
]

const rows: MonthRow[] = Array.from({ length: 12 }, (_, month) => ({
  month,
  air: [{ max: 29.8, min: 22.2 }],
  rainDays: 0.9,
  sunHours: 10.2,
  seaTemperature: month === 7 ? 26.3 : 13.15,
  lifeguardedBeaches: month === 7 ? 79 : 0,
}))

const chart = (name: RegExp) => screen.getByRole('region', { name })

describe('YearChart', () => {
  it('draws one chart per measure, each with twelve months', () => {
    render(<YearChart bathingMonths={[7]} rows={rows} stations={stations} />)

    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(4)
    const sea = chart(/Agua del Mediterráneo/)
    const [bars] = within(sea).getAllByRole('list')
    expect(within(bars!).getAllByRole('listitem')).toHaveLength(12)
    expect(within(sea).getByText('26,3')).toBeTruthy()
  })

  it('names the station its air and rain figures come from', () => {
    render(<YearChart bathingMonths={[]} rows={rows} stations={stations} />)

    expect(chart(/Máxima en San Javier Aeropuerto/)).toBeTruthy()
    expect(chart(/Días de lluvia en San Javier Aeropuerto/)).toBeTruthy()
  })

  it('scales bars from zero and keeps a mark for an empty month', () => {
    render(<YearChart bathingMonths={[7]} rows={rows} stations={stations} />)

    const [bars] = within(chart(/Agua del Mediterráneo/)).getAllByRole('list')
    const heights = within(bars!)
      .getAllByRole('listitem')
      .map((item) => (item.lastElementChild as HTMLElement).style.height)
    expect(heights[7]).toBe('5rem')
    expect(heights[0]).toBe('2.5rem')

    const [lifeguards] = within(chart(/Playas con socorrista/)).getAllByRole(
      'list',
    )
    const january = within(lifeguards!).getAllByRole('listitem')[0]!
      .lastElementChild as HTMLElement
    expect(january.style.height).toBe('0rem')
    expect(january.style.minHeight).toBe('2px')
  })

  it('marks the bathing months with a stronger bar', () => {
    render(<YearChart bathingMonths={[7]} rows={rows} stations={stations} />)

    const [bars] = within(chart(/Agua del Mediterráneo/)).getAllByRole('list')
    const items = within(bars!).getAllByRole('listitem')
    expect(items[7]!.lastElementChild?.className).toContain('bg-ocean-600')
    expect(items[6]!.lastElementChild?.className).toContain('bg-ocean-300')
  })
})

describe('YearChart in English', () => {
  it('translates the chart titles, months and decimal separators', () => {
    render(
      <LocaleProvider locale="en">
        <YearChart bathingMonths={[7]} rows={rows} stations={stations} />
      </LocaleProvider>,
    )

    const sea = chart(/Mediterranean water/)
    expect(within(sea).getAllByText('August:').length).toBeGreaterThan(0)
    expect(chart(/Beaches with a lifeguard/)).toBeTruthy()
    expect(screen.queryByText(/agosto|Agua|Playas/)).toBeNull()
  })
})
