import { describe, expect, it } from 'vitest'

import accessibility from '../../data/accessibility.json'
import {
  explainAccessibilityCategory,
  formatAccessibilityHours,
  formatAccessibilitySeason,
} from './accessibility-format'

describe('formatAccessibilitySeason', () => {
  it('writes long dates with the year once', () => {
    expect(formatAccessibilitySeason('Del 15/06/24 al 01/10/24')).toEqual({
      text: 'Del 15 de junio al 1 de octubre de 2024',
      year: 2024,
    })
  })

  it('names the month once when both dates share it', () => {
    expect(formatAccessibilitySeason('Del 01/09/26 al 30/09/26').text).toBe(
      'Del 1 al 30 de septiembre de 2026',
    )
  })

  it('keeps both years when the season crosses a year', () => {
    expect(formatAccessibilitySeason('Del 15/12/2025 al 10/01/2026')).toEqual({
      text: 'Del 15 de diciembre de 2025 al 10 de enero de 2026',
      year: 2026,
    })
  })

  it('returns a string in another shape unchanged, with no year', () => {
    expect(formatAccessibilitySeason('Todo el a&ntilde;o')).toEqual({
      text: 'Todo el año',
    })
    expect(formatAccessibilitySeason('Del 15/13/24 al 01/10/24')).toEqual({
      text: 'Del 15/13/24 al 01/10/24',
    })
  })

  it('parses every season in the data', () => {
    Object.values(accessibility.values).forEach((sheet) => {
      if (!('season' in sheet) || !sheet.season) return
      expect(formatAccessibilitySeason(sheet.season).year, sheet.season).toBe(
        2000 + Number(sheet.season.slice(-2)),
      )
    })
  })
})

describe('formatAccessibilityHours', () => {
  it.each([
    ['De 11:30 a 19:30', '11:30–19:30'],
    [
      'Del 01/07 al 31/08 De 11:00h a 19:00h',
      'Del 1 de julio al 31 de agosto: 11:00–19:00',
    ],
    [
      'Del 01/07 al 31/08 de 11:30h a 20.00 h',
      'Del 1 de julio al 31 de agosto: 11:30–20:00',
    ],
    [
      'Del 26/06 al 31/08. De 11:30h a 19:30h.',
      'Del 26 de junio al 31 de agosto: 11:30–19:30',
    ],
    [
      'Del 1 de julio al 31 de agosto De 9:30 h a 19:30 h',
      'Del 1 de julio al 31 de agosto: 09:30–19:30',
    ],
    [
      'Del 30/05 a 30/06 y del 01/09 al 30/09 de 11:00 a 19:00h Del 01/07 al 31/08 de 11:00h a 20:00h .',
      'Del 30 de mayo al 30 de junio y del 1 al 30 de septiembre: 11:00–19:00. Del 1 de julio al 31 de agosto: 11:00–20:00',
    ],
    [
      'Del 01/06 al 30/09 de 11:00 h a 19:00 h / Del 01/07 al 31/08 de 11:30 a 19:30',
      'Del 1 de junio al 30 de septiembre: 11:00–19:00. Del 1 de julio al 31 de agosto: 11:30–19:30',
    ],
    [
      'Ba&ntilde;o asistido del 01/06 al 30/09 de 11:00 h a 14:00 h y de 17:00 a 19:00 h',
      'Baño asistido del 1 de junio al 30 de septiembre: 11:00–14:00 y 17:00–19:00',
    ],
  ])('rewrites "%s"', (raw, expected) => {
    expect(formatAccessibilityHours(raw)).toBe(expected)
  })

  it('leaves a date that carries a year alone', () => {
    expect(formatAccessibilityHours('Del 15/06/10 al 01/09/10')).toBe(
      'Del 15/06/10 al 01/09/10',
    )
  })

  it('drops the calendar widget leftovers', () => {
    expect(
      formatAccessibilityHours(
        'Del 27/06 al 31/08 de 11:30 a 19:30 Lunes - Martes - Miércoles - Jueves - Viernes - Sábado - Domingo Desde: 11:30 Hasta: 19:30',
      ),
    ).toBe('Del 27 de junio al 31 de agosto: 11:30–19:30')
    expect(
      formatAccessibilityHours(
        'Del 01/07 al 15/09 de 11:30 h a 19:30 h Desde: 01/07/2026 Hasta: 15/09/2026',
      ),
    ).toBe('Del 1 de julio al 15 de septiembre: 11:30–19:30')
  })

  it('drops a period printed twice in a row', () => {
    expect(
      formatAccessibilityHours(
        'Calendario de la playa: Del 01/07 al 31/08 de 11:00 h a 20:00 h Del 01/07 al 31/08 de 11:00h a 20:00h',
      ),
    ).toBe(
      'Calendario de la playa: Del 1 de julio al 31 de agosto: 11:00–20:00',
    )
  })

  it('keeps the same period when it belongs to two places', () => {
    const text = formatAccessibilityHours(
      'En c/ Pintor Miguel &Aacute;ngel Del 01/07 al 31/08 de 11:30 a 19:30 En c/ Pintor Delacroix Del 01/07 al 31/08 de 11:30 h a 19:30 h',
    )
    expect(text).toBe(
      'En c/ Pintor Miguel Ángel Del 1 de julio al 31 de agosto: 11:30–19:30. En c/ Pintor Delacroix Del 1 de julio al 31 de agosto: 11:30–19:30',
    )
  })

  it('leaves no raw date, entity or "h" suffix in any sheet of the data', () => {
    Object.values(accessibility.values).forEach((sheet) => {
      if (!('hours' in sheet) || !sheet.hours) return
      const text = formatAccessibilityHours(sheet.hours)
      expect(text, sheet.hours).not.toMatch(/\d\/\d|&[a-z]+;|\d\s?h\b|Lunes -/)
      expect(text, sheet.hours).toMatch(/\d{2}:\d{2}–\d{2}:\d{2}/)
    })
  })
})

describe('explainAccessibilityCategory', () => {
  it('says a companion is always needed where the access is not practicable', () => {
    expect(
      explainAccessibilityCategory('no practicable parcialmente equipada'),
    ).toBe(
      'El acceso tiene obstáculos, como rampas muy inclinadas o escalones: en silla de ruedas hace falta siempre un acompañante. Tiene parte del equipamiento adaptado.',
    )
  })

  it('does not read "no accesible" or "no practicable" as their opposites', () => {
    expect(explainAccessibilityCategory('no accesible')).toMatch(
      /^En silla de ruedas no se puede entrar/,
    )
    expect(explainAccessibilityCategory('equipada pero no accesible')).toBe(
      'En silla de ruedas no se puede entrar en la playa, ni siquiera con acompañante, aunque tiene equipamiento adaptado.',
    )
  })

  it('adds the bathing help when the category names it', () => {
    expect(
      explainAccessibilityCategory('punto accesible con baño asistido'),
    ).toMatch(/sin ayuda:.*Hay personal que ayuda a bañarse/)
  })

  it('does not pick one reading when the sheet rates two zones', () => {
    expect(
      explainAccessibilityCategory(
        'en zona plaza bohemia practicable equipada y en zona monte blanco practicable sin equipamientos',
      ),
    ).toMatch(/cambia según la zona/)
  })

  it('explains every category in the data', () => {
    Object.values(accessibility.values).forEach(({ category }) => {
      expect(explainAccessibilityCategory(category), category).toBeTruthy()
    })
  })

  it('returns undefined for an unknown category', () => {
    expect(explainAccessibilityCategory('sin valorar')).toBeUndefined()
  })
})

describe('accessibility wording in English', () => {
  it('writes the season as day and month with the year once', () => {
    expect(formatAccessibilitySeason('Del 15/06/24 al 01/10/24', 'en')).toEqual(
      { text: '15 June to 1 October 2024', year: 2024 },
    )
    expect(formatAccessibilitySeason('Del 13/06/26 al 30/06/26', 'en')).toEqual(
      { text: '13 to 30 June 2026', year: 2026 },
    )
    expect(formatAccessibilitySeason('Del 15/12/25 al 10/01/26', 'en')).toEqual(
      { text: '15 December 2025 to 10 January 2026', year: 2026 },
    )
  })

  it('formats every season in the data without Spanish words', () => {
    Object.values(accessibility.values).forEach((sheet) => {
      if (!('season' in sheet) || !sheet.season) return
      const { text, year } = formatAccessibilitySeason(sheet.season, 'en')
      expect(text, sheet.season).toMatch(
        /^\d{1,2}( [A-Z][a-z]+)? to \d{1,2} [A-Z][a-z]+ \d{4}$/,
      )
      expect(year).toBe(formatAccessibilitySeason(sheet.season).year)
    })
  })

  it('passes English hours through, since the overlay stores them ready', () => {
    expect(
      formatAccessibilityHours('1 July to 31 August: 11:00–19:00', 'en'),
    ).toBe('1 July to 31 August: 11:00–19:00')
  })

  it('explains the English category terms', () => {
    expect(
      explainAccessibilityCategory('practicable, partly equipped', 'en'),
    ).toBe(
      'It can be used in a wheelchair without help or with occasional help from a companion. It has part of the adapted equipment.',
    )
    expect(explainAccessibilityCategory('not accessible', 'en')).toBe(
      'A wheelchair cannot get onto the beach, not even with a companion.',
    )
    expect(
      explainAccessibilityCategory('equipped but not accessible', 'en'),
    ).toBe(
      'A wheelchair cannot get onto the beach, not even with a companion, although it has adapted equipment.',
    )
    expect(
      explainAccessibilityCategory(
        'accessible point with assisted bathing',
        'en',
      ),
    ).toContain('Staff help you bathe in an amphibious chair.')
    expect(explainAccessibilityCategory('not rated', 'en')).toBeUndefined()
  })
})
