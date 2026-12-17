import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { LocaleProvider } from '@/i18n/locale-context'

import { formatMunicipalityMeta } from './municipality-card'
import { MunicipalityRow } from './municipality-row'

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
    <a href={`/municipios/${params.slug}`} {...props}>
      {children}
    </a>
  ),
}))

describe('MunicipalityRow', () => {
  it('links the municipality with its beach and blue flag counts', () => {
    render(
      <MunicipalityRow
        beachCount={36}
        blueFlagCount={1}
        name="Águilas"
        slug="aguilas"
      />,
    )
    const link = screen.getByRole('link', {
      name: 'Águilas 36 playas · 1 bandera azul',
    })
    expect(link.getAttribute('href')).toBe('/municipios/aguilas')
  })

  it('counts beaches and Blue Flags in English', () => {
    render(
      <LocaleProvider locale="en">
        <MunicipalityRow
          beachCount={36}
          blueFlagCount={1}
          name="Águilas"
          slug="aguilas"
        />
      </LocaleProvider>,
    )
    expect(
      screen.getByRole('link', { name: 'Águilas 36 beaches · 1 Blue Flag' }),
    ).toBeTruthy()
    expect(formatMunicipalityMeta(1, 2, 'en')).toBe('1 beach · 2 Blue Flags')
    expect(formatMunicipalityMeta(3, 0, 'en')).toBe('3 beaches')
  })

  it('marks the row when it is active', () => {
    render(
      <MunicipalityRow
        isActive
        beachCount={2}
        blueFlagCount={0}
        name="La Unión"
        slug="la-union"
      />,
    )
    expect(screen.getByRole('link').classList.contains('ring-ocean-400')).toBe(
      true,
    )
  })
})
