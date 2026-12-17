import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { LocaleProvider } from '@/i18n/locale-context'

import { ChipFilterBar } from './chip-filter-bar'

describe('ChipFilterBar', () => {
  it('toggles an access level on', () => {
    const onChange = vi.fn()
    render(<ChipFilterBar filters={{}} onChange={onChange} />)

    fireEvent.click(screen.getByRole('button', { name: 'Acceso fácil' }))

    expect(onChange).toHaveBeenCalledWith({ accessDifficulty: ['easy'] })
  })

  it('toggles a need flag off when already pressed', () => {
    const onChange = vi.fn()
    render(
      <ChipFilterBar filters={{ dogFriendly: true }} onChange={onChange} />,
    )

    const chip = screen.getByRole('button', { name: 'Admite perros' })
    expect(chip.getAttribute('aria-pressed')).toBe('true')
    fireEvent.click(chip)

    expect(onChange).toHaveBeenCalledWith({ dogFriendly: undefined })
  })

  it('clears all filters', () => {
    const onChange = vi.fn()
    render(
      <ChipFilterBar
        filters={{ lifeguard: true, occupancy: ['low'] }}
        onChange={onChange}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Limpiar filtros (2)' }))

    expect(onChange).toHaveBeenCalledWith({})
  })

  it('hides the clear button without active filters', () => {
    render(<ChipFilterBar filters={{}} onChange={vi.fn()} />)

    expect(screen.queryByText(/Limpiar filtros/)).toBeNull()
  })
})

describe('ChipFilterBar in English', () => {
  it('labels groups, chips and the reset in English', () => {
    const onChange = vi.fn()
    render(
      <LocaleProvider locale="en">
        <ChipFilterBar filters={{ dogFriendly: true }} onChange={onChange} />
      </LocaleProvider>,
    )

    expect(screen.getByRole('group', { name: 'Occupancy' })).toBeTruthy()
    expect(
      screen
        .getByRole('button', { name: 'Dogs allowed' })
        .getAttribute('aria-pressed'),
    ).toBe('true')
    fireEvent.click(screen.getByRole('button', { name: 'Easy access' }))
    expect(onChange).toHaveBeenCalledWith({
      dogFriendly: true,
      accessDifficulty: ['easy'],
    })
    expect(
      screen.getByRole('button', { name: 'Clear filters (1)' }),
    ).toBeTruthy()
  })
})
