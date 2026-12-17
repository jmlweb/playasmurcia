import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { LocaleProvider } from '@/i18n/locale-context'

import { TrainAccessNotice } from './train-access-notice'

describe('TrainAccessNotice', () => {
  it('names the station, the line and the frequency with the timetable dates', () => {
    render(
      <TrainAccessNotice
        trainAccess={{ station: 'Los Nietos Pescadería', distanceMeters: 285 }}
      />,
    )
    const text = screen.getByRole('note').textContent

    expect(text).toContain(
      'La estación Los Nietos Pescadería, de Cercanías Cartagena, línea 1 (Cartagena–Los Nietos), está a unos 300 m en línea recta.',
    )
    expect(text).toContain('15 estaciones')
    expect(text).toContain(
      'Circulan 22 trenes por sentido los días laborables, 14 los sábados y 13 los domingos',
    )
    expect(text).toContain('del 8 de diciembre de 2026 al 6 de enero de 2027')
  })

  it('cites the Renfe map and the Renfe open timetable', () => {
    render(
      <TrainAccessNotice
        trainAccess={{ station: 'Los Nietos Pescadería', distanceMeters: 285 }}
      />,
    )

    expect(
      screen
        .getByRole('link', { name: /plano de Cercanías Cartagena/ })
        .getAttribute('href'),
    ).toMatch(/^https:\/\/www\.renfe\.com\//)
    expect(
      screen
        .getByRole('link', { name: /datos abiertos \(GTFS\)/ })
        .getAttribute('href'),
    ).toBe('https://data.renfe.com/dataset/horarios-cercanias')
  })
})

describe('TrainAccessNotice in English', () => {
  it('writes the station, the frequency and the dates in English', () => {
    render(
      <LocaleProvider locale="en">
        <TrainAccessNotice
          trainAccess={{
            station: 'Los Nietos Pescadería',
            distanceMeters: 1586,
          }}
        />
      </LocaleProvider>,
    )
    const text = screen.getByRole('note').textContent

    expect(text).toContain('By train')
    expect(text).toContain(
      'Los Nietos Pescadería station, on Cercanías Cartagena, line 1 (Cartagena–Los Nietos), is about 1.6 km away in a straight line.',
    )
    expect(text).toContain('The line has 15 stations')
    expect(text).toContain(
      'There are 22 trains each way on weekdays, 14 on Saturdays and 13 on Sundays',
    )
    expect(text).toContain('from 8 December 2026 to 6 January 2027')
    expect(
      screen.getByRole('link', { name: /open data \(GTFS\)/ }),
    ).toBeTruthy()
  })
})
