import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { LocaleProvider } from '@/i18n/locale-context'

import { StageBeachRow } from './stage-beach-row'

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
    <a href={`/playas/${params.slug}`} {...props}>
      {children}
    </a>
  ),
}))

describe('StageBeachRow', () => {
  it('links the beach with its stage and town', () => {
    render(
      <StageBeachRow
        municipality="Cartagena"
        name="Cala Reona"
        slug="cala-reona"
        stage={3}
      />,
    )
    const link = screen.getByRole('link', {
      name: 'Cala Reona Etapa 3 · Cartagena',
    })
    expect(link.getAttribute('href')).toBe('/playas/cala-reona')
  })

  it('leaves the town out when it is unknown', () => {
    render(
      <StageBeachRow
        municipality=""
        name="El Mojón"
        slug="el-mojon"
        stage={1}
      />,
    )
    expect(screen.getByRole('link', { name: 'El Mojón Etapa 1' })).toBeTruthy()
  })
})

describe('StageBeachRow in English', () => {
  it('names the stage in English', () => {
    render(
      <LocaleProvider locale="en">
        <StageBeachRow
          municipality="Cartagena"
          name="Cala Reona"
          slug="cala-reona"
          stage={3}
        />
      </LocaleProvider>,
    )
    expect(
      screen.getByRole('link', { name: 'Cala Reona Stage 3 · Cartagena' }),
    ).toBeTruthy()
  })
})
