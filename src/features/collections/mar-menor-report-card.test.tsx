import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import type { MarMenorReport } from '@/lib/mar-menor-report'

import { LocaleProvider } from '@/i18n/locale-context'

import { MarMenorReportCard } from './mar-menor-report-card'

const report: MarMenorReport = {
  title: 'Informe de prueba',
  publisher: 'IEO-CSIC, proyecto BELICH2',
  publishedOn: '2026-10-15',
  period: '27 de septiembre a 13 de octubre de 2026',
  conclusion: 'La laguna volvió a una situación normal.',
  url: 'https://belich.ieo.csic.es/informe.pdf',
  indexUrl: 'https://belich.ieo.csic.es/publicaciones/',
  checkedOn: '2026-12-08',
}

describe('MarMenorReportCard', () => {
  it('shows the report date, its conclusion and the link to the PDF', () => {
    render(<MarMenorReportCard report={report} />)

    const card = screen.getByRole('region', { name: 'Estado del Mar Menor' })
    expect(card.textContent).toContain('15 de octubre de 2026')
    expect(card.textContent).toContain(
      'Periodo analizado: 27 de septiembre a 13 de octubre de 2026.',
    )
    expect(screen.getByText(report.conclusion)).toBeTruthy()
    expect(
      screen
        .getByRole('link', { name: 'Leer el informe (PDF)' })
        .getAttribute('href'),
    ).toBe(report.url)
  })

  it('links the index of reports and says when it was last checked', () => {
    render(<MarMenorReportCard report={report} />)

    expect(
      screen
        .getByRole('link', { name: 'todos los informes del IEO-CSIC' })
        .getAttribute('href'),
    ).toBe(report.indexUrl)
    expect(screen.getByText('8 de diciembre de 2026')).toBeTruthy()
  })

  it('renders in English', () => {
    render(
      <LocaleProvider locale="en">
        <MarMenorReportCard
          report={{ ...report, period: '27 September to 13 October 2026' }}
        />
      </LocaleProvider>,
    )

    const card = screen.getByRole('region', { name: 'State of the Mar Menor' })
    expect(card.textContent).toContain(
      'Latest scientific report from IEO-CSIC, proyecto BELICH2, 15 October 2026. Period covered: 27 September to 13 October 2026.',
    )
    expect(card.textContent).toContain('Checked on 8 December 2026.')
    expect(
      screen.getByRole('link', { name: 'all IEO-CSIC reports' }),
    ).toBeTruthy()
  })
})
