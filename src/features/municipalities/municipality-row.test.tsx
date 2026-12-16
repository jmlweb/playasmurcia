import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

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
