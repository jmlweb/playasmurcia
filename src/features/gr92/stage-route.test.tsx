import { render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { LocaleProvider } from '@/i18n/locale-context'
import { getGr92, gr92 } from '@/lib/gr92'

import { StageRoute } from './stage-route'

vi.mock('@tanstack/react-router', () => ({
  Link: ({
    children,
    to,
    params,
    ...props
  }: React.ComponentProps<'a'> & { to: string; params: { slug: string } }) => (
    <a href={to.replace('$slug', params.slug)} {...props}>
      {children}
    </a>
  ),
}))

const beaches = [
  { code: '560', name: 'Playa de Portmán', slug: 'playa-de-portman', stage: 4 },
]

describe('StageRoute', () => {
  it('draws the strip to scale, one segment per stage', () => {
    render(<StageRoute beaches={beaches} stages={gr92.stages} />)

    const strip = screen.getByRole('list', { name: /Etapas a escala/ })
    const segments = within(strip).getAllByRole('listitem')
    expect(segments).toHaveLength(9)
    expect(segments[2]!.style.flexGrow).toBe('37.9')
    expect(segments[2]!.textContent).toBe(
      'Etapa 3: 37,9 km, dificultad baja-media',
    )
  })

  it('shows each stage with its length, time, ends and points in between', () => {
    render(<StageRoute beaches={beaches} stages={gr92.stages} />)

    const stage = screen.getByText('Etapa 3').closest('li') as HTMLElement
    expect(within(stage).getByText('37,9 km')).toBeTruthy()
    expect(within(stage).getByText('12:56 h')).toBeTruthy()
    expect(stage.textContent).toContain('Playa El Arenal (Los Urrutias')
    expect(stage.textContent).toContain('por Cabo de Palos')
    expect(stage.textContent).toContain('a Portmán')
  })

  it('links a beach from the stage it belongs to', () => {
    render(<StageRoute beaches={beaches} stages={gr92.stages} />)

    const stage = screen.getByText('Etapa 4').closest('li') as HTMLElement
    expect(
      within(stage)
        .getByRole('link', { name: 'Playa de Portmán' })
        .getAttribute('href'),
    ).toBe('/playas/playa-de-portman')
  })

  it('labels every difficulty in words, not by color alone', () => {
    render(<StageRoute beaches={[]} stages={gr92.stages} />)

    expect(screen.getByText('Dificultad alta')).toBeTruthy()
    expect(screen.getByText('Dificultad baja-media')).toBeTruthy()
  })
})

describe('StageRoute in English', () => {
  it('translates stages, difficulty and distances', () => {
    render(
      <LocaleProvider locale="en">
        <StageRoute beaches={beaches} stages={getGr92('en').stages} />
      </LocaleProvider>,
    )

    const strip = screen.getByRole('list', { name: /Stages to scale/ })
    expect(within(strip).getAllByRole('listitem')[2]!.textContent).toBe(
      'Stage 3: 37.9 km, low to medium difficulty',
    )
    expect(screen.getByText('High difficulty')).toBeTruthy()
    const stage = screen.getByText('Stage 3').closest('li') as HTMLElement
    expect(within(stage).getByText('Low to medium')).toBeTruthy()
    expect(stage.textContent).toContain('via Cabo de Palos')
    expect(stage.textContent).toContain('to Portmán')
  })
})
