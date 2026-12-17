import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { LocaleProvider } from '@/i18n/locale-context'

import { CollectionRow } from './collection-row'

vi.mock('@tanstack/react-router', () => ({
  Link: ({
    children,
    params,
    to: _to,
    ...props
  }: {
    children: React.ReactNode
    params: { slug: string }
    to: string
  }) => (
    <a href={`/colecciones/${params.slug}`} {...props}>
      {children}
    </a>
  ),
}))

describe('CollectionRow', () => {
  it('links the collection with its beach count', () => {
    render(<CollectionRow beachCount={43} slug="mar-menor" title="Mar Menor" />)
    const link = screen.getByRole('link', { name: 'Mar Menor 43 playas' })
    expect(link.getAttribute('href')).toBe('/colecciones/mar-menor')
  })

  it('uses the singular for one beach', () => {
    render(<CollectionRow beachCount={1} slug="nudista" title="Nudista" />)
    expect(screen.getByRole('link', { name: 'Nudista 1 playa' })).toBeTruthy()
  })

  it('counts beaches in English', () => {
    render(
      <LocaleProvider locale="en">
        <CollectionRow beachCount={43} slug="mar-menor" title="Mar Menor" />
      </LocaleProvider>,
    )
    expect(
      screen.getByRole('link', { name: 'Mar Menor 43 beaches' }),
    ).toBeTruthy()
  })
})
