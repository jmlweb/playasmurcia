import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { LocaleProvider } from '@/i18n/locale-context'

import { AskNote } from './ask-note'

describe('AskNote', () => {
  it('explains in Spanish how the question was read', () => {
    render(<AskNote hasFilters question="cala con perro" onDismiss={vi.fn()} />)

    expect(screen.getByText(/Has buscado/).textContent).toBe(
      'Has buscado cala con perro. Lo hemos convertido en estos filtros; quita los que no encajen. Ocultar aviso',
    )
  })

  it('explains it in English on an English page', () => {
    render(
      <LocaleProvider locale="en">
        <AskNote hasFilters question="cove with a dog" onDismiss={vi.fn()} />
      </LocaleProvider>,
    )

    expect(screen.getByText(/You searched for/).textContent).toBe(
      'You searched for cove with a dog. We turned it into these filters; remove any that do not fit. Hide note',
    )
    expect(screen.getByRole('button', { name: 'Hide note' })).toBeTruthy()
  })

  it('says in English when the question produced no filter', () => {
    render(
      <LocaleProvider locale="en">
        <AskNote
          hasFilters={false}
          question="something nice"
          onDismiss={vi.fn()}
        />
      </LocaleProvider>,
    )

    expect(screen.getByText(/We could not turn/).textContent).toBe(
      'We could not turn something nice into filters. Choose your own in the panel. Hide note',
    )
  })
})
