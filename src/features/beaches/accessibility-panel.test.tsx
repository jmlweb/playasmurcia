import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { AccessibilityPanel } from './accessibility-panel'

const sheet = {
  year: 2026,
  category: 'practicable equipada con baño asistido',
  assistedBathing: 'staff' as const,
  amphibiousChairs: 2,
  walkway: true,
  adaptedToilets: true,
  adaptedBathingZone: true,
  season: 'Del 01/07/26 al 15/09/26',
  hours: 'De 11:30 a 19:30',
  sourceUrl: 'https://itrem.carm.es/es/playa/playa-612/',
}

describe('AccessibilityPanel', () => {
  it('shows the category, the bathing help with its season and the equipment', () => {
    render(<AccessibilityPanel sheet={sheet} />)
    expect(screen.getByRole('heading', { name: 'Accesibilidad' })).toBeTruthy()
    expect(
      screen.getByText('Practicable equipada con baño asistido'),
    ).toBeTruthy()
    expect(
      screen.getByText(/personal de la playa acompaña al baño/),
    ).toBeTruthy()
    expect(
      screen.getByText('Temporada: Del 1 de julio al 15 de septiembre de 2026'),
    ).toBeTruthy()
    expect(screen.getByText('Horario: 11:30–19:30')).toBeTruthy()
    expect(
      screen.getByText(/Se puede usar en silla de ruedas sin ayuda o con/),
    ).toBeTruthy()
    expect(
      screen.getByText(
        /2 sillas anfibias, pasarela sobre la arena, aseo adaptado/,
      ),
    ).toBeTruthy()
    expect(
      screen
        .getByRole('link', { name: /ficha de accesibilidad de ITREM/ })
        .getAttribute('href'),
    ).toBe(sheet.sourceUrl)
  })

  it('writes the consultation date in Spanish, not as an ISO date', () => {
    render(<AccessibilityPanel sheet={sheet} />)
    expect(
      screen.getByText(/consultada el \d{1,2} de [a-z]+ de \d{4}/),
    ).toBeTruthy()
  })

  it('says so when the season dates are from an earlier year than the sheet', () => {
    render(
      <AccessibilityPanel
        sheet={{ ...sheet, season: 'Del 15/06/24 al 01/10/24' }}
      />,
    )
    expect(
      screen.getByText(
        'Temporada: Del 15 de junio al 1 de octubre de 2024. Son las fechas de 2024: la ficha de 2026 no las actualiza',
      ),
    ).toBeTruthy()
  })

  it('describes a chair loan as needing a companion', () => {
    render(
      <AccessibilityPanel
        sheet={{ ...sheet, assistedBathing: 'loan', amphibiousChairs: 1 }}
      />,
    )
    expect(screen.getByText(/hace falta ir con acompañante/)).toBeTruthy()
    expect(screen.getByText(/1 silla anfibia,/)).toBeTruthy()
  })
})
