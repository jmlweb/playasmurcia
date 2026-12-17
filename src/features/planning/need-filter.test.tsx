import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import type { GoodFor } from '@/lib/stay-bases'

import { LocaleProvider } from '@/i18n/locale-context'

import { NeedFilter } from './need-filter'

const needs: { goodFor: GoodFor; label: string; count: number }[] = [
  { goodFor: 'ninos', label: 'Con niños pequeños', count: 1 },
  { goodFor: 'calas', label: 'Calas y snorkel', count: 1 },
]

const zones: { id: string; name: string; goodFor: GoodFor[] }[] = [
  { id: 'la-manga', name: 'La Manga del Mar Menor', goodFor: ['ninos'] },
  { id: 'aguilas', name: 'Águilas', goodFor: ['calas'] },
]

describe('NeedFilter', () => {
  it('lists no zones until a need is chosen', () => {
    render(
      <NeedFilter
        labelledBy="que-buscas"
        needs={needs}
        selected={undefined}
        zones={zones}
        onSelect={vi.fn()}
      />,
    )

    expect(screen.queryByRole('link')).toBeNull()
    expect(
      screen
        .getByRole('button', { name: /Calas y snorkel/ })
        .getAttribute('aria-pressed'),
    ).toBe('false')
  })

  it('answers a need with its zones, linked to their slides', () => {
    render(
      <NeedFilter
        labelledBy="que-buscas"
        needs={needs}
        selected="calas"
        zones={zones}
        onSelect={vi.fn()}
      />,
    )

    expect(screen.getByText(/1 de 2 zonas/)).toBeTruthy()
    expect(
      screen.getByRole('link', { name: 'Águilas' }).getAttribute('href'),
    ).toBe('#aguilas')
    expect(screen.queryByRole('link', { name: /La Manga/ })).toBeNull()
  })

  it('selects a need and clears it when pressed again', () => {
    const onSelect = vi.fn()
    const { rerender } = render(
      <NeedFilter
        labelledBy="que-buscas"
        needs={needs}
        selected={undefined}
        zones={zones}
        onSelect={onSelect}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: /Calas y snorkel/ }))
    expect(onSelect).toHaveBeenLastCalledWith('calas')

    rerender(
      <NeedFilter
        labelledBy="que-buscas"
        needs={needs}
        selected="calas"
        zones={zones}
        onSelect={onSelect}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: /Calas y snorkel/ }))
    expect(onSelect).toHaveBeenLastCalledWith(undefined)
  })
})

describe('NeedFilter in English', () => {
  it('counts the matching areas in English', () => {
    const { container } = render(
      <LocaleProvider locale="en">
        <NeedFilter
          labelledBy="que-buscas"
          needs={needs}
          selected="calas"
          zones={zones}
          onSelect={vi.fn()}
        />
      </LocaleProvider>,
    )

    expect(container.querySelector('[aria-live]')?.textContent).toBe(
      '1 of 2 areas: Águilas.',
    )
  })
})
