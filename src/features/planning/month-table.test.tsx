import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import type { ClimateStation } from '@/lib/climate-normals'
import type { MonthRow } from '@/lib/when-to-go'

import { LocaleProvider } from '@/i18n/locale-context'

import { MonthTable } from './month-table'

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
  seaTemperature: 26.3,
  lifeguardedBeaches: month === 7 ? 79 : 0,
}))

describe('MonthTable', () => {
  it('renders one labelled row per month', () => {
    render(<MonthTable rows={rows} stations={stations} />)

    const august = screen.getByRole('row', { name: /^agosto/ })
    expect(screen.getAllByRole('rowheader')).toHaveLength(12)
    expect(within(august).getByText('30 / 22 °C')).toBeTruthy()
    expect(within(august).getByText('0,9')).toBeTruthy()
    expect(within(august).getByText('10,2')).toBeTruthy()
    expect(within(august).getByText('26,3 °C')).toBeTruthy()
    expect(within(august).getByText('79')).toBeTruthy()
  })

  it('names the station in the temperature column', () => {
    render(<MonthTable rows={rows} stations={stations} />)

    expect(
      screen.getByRole('columnheader', {
        name: 'Máx. / mín. en San Javier Aeropuerto',
      }),
    ).toBeTruthy()
  })

  it('names the station behind the rain and sunshine columns', () => {
    render(<MonthTable rows={rows} stations={stations} />)

    expect(
      screen.getByRole('columnheader', {
        name: 'Días de lluvia en San Javier Aeropuerto',
      }),
    ).toBeTruthy()
    expect(
      screen.getByRole('columnheader', {
        name: 'Horas de sol al día en San Javier Aeropuerto',
      }),
    ).toBeTruthy()
  })

  it('drops the sunshine column when no row has it', () => {
    render(
      <MonthTable
        rows={rows.map((row) => ({ ...row, sunHours: undefined }))}
        stations={stations}
      />,
    )

    expect(
      screen.queryByRole('columnheader', { name: /^Horas de sol al día/ }),
    ).toBeNull()
  })
})

describe('MonthTable in English', () => {
  it('translates months, headers and decimal separators', () => {
    render(
      <LocaleProvider locale="en">
        <MonthTable rows={rows} stations={stations} />
      </LocaleProvider>,
    )

    expect(
      screen.getByRole('region', {
        name: 'Climate, sea and lifeguards by month',
      }),
    ).toBeTruthy()
    const august = screen.getByRole('row', { name: /^August/ })
    expect(within(august).getByText('30 / 22 °C')).toBeTruthy()
    expect(within(august).getByText('0.9')).toBeTruthy()
    expect(within(august).getByText('26.3 °C')).toBeTruthy()
    expect(
      screen.getByRole('columnheader', {
        name: 'Hours of sunshine a day at San Javier Aeropuerto',
      }),
    ).toBeTruthy()
    expect(
      screen.getByRole('columnheader', { name: 'Beaches with a lifeguard' }),
    ).toBeTruthy()
  })
})
