import { describe, expect, it } from 'vitest'

import { formatReportDate, marMenorReport } from './mar-menor-report'

describe('marMenorReport', () => {
  it('carries ISO dates and https links to the IEO-CSIC site', () => {
    expect(marMenorReport.publishedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(marMenorReport.checkedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(marMenorReport.checkedOn >= marMenorReport.publishedOn).toBe(true)
    expect(marMenorReport.url).toMatch(/^https:\/\/belich\.ieo\.csic\.es\//)
    expect(marMenorReport.indexUrl).toMatch(
      /^https:\/\/belich\.ieo\.csic\.es\//,
    )
    expect(marMenorReport.conclusion.trim()).not.toBe('')
  })
})

describe('formatReportDate', () => {
  it('writes the date in Spanish without shifting the day', () => {
    expect(formatReportDate('2026-10-15')).toBe('15 de octubre de 2026')
    expect(formatReportDate('2026-01-01')).toBe('1 de enero de 2026')
  })
})
