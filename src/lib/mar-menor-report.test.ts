import { describe, expect, it } from 'vitest'

import {
  formatReportDate,
  getMarMenorReport,
  marMenorReport,
} from './mar-menor-report'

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

describe('getMarMenorReport', () => {
  it('returns the Spanish report by default', () => {
    expect(getMarMenorReport()).toBe(marMenorReport)
    expect(getMarMenorReport('es')).toBe(marMenorReport)
  })

  it('translates the prose and keeps the title, dates and links in English', () => {
    const english = getMarMenorReport('en')
    expect(english.period).toBe('27 September to 13 October 2026')
    expect(english.publisher).toBe('IEO-CSIC, BELICH2 project')
    expect(english.conclusion).toMatch(/^After the rains of 2 October/)
    expect(english.conclusion).not.toBe(marMenorReport.conclusion)
    // The document's own title is not translated
    expect(english.title).toBe(marMenorReport.title)
    expect(english.url).toBe(marMenorReport.url)
    expect(english.publishedOn).toBe(marMenorReport.publishedOn)
    expect(english.checkedOn).toBe(marMenorReport.checkedOn)
  })
})

describe('formatReportDate in English', () => {
  it('writes day, month and year without shifting the day', () => {
    expect(formatReportDate('2026-10-15', 'en')).toBe('15 October 2026')
    expect(formatReportDate('2026-01-01', 'en')).toBe('1 January 2026')
  })
})
