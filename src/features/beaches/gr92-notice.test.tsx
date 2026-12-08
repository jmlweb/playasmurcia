import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { Gr92Notice } from './gr92-notice'

vi.mock('@tanstack/react-router', () => ({
  Link: ({ to, children }: { to: string; children: React.ReactNode }) => (
    <a href={to}>{children}</a>
  ),
}))

describe('Gr92Notice', () => {
  it('says what the guide says of the trail at the beach and links the trail page', () => {
    render(<Gr92Notice beachCode="560" />)

    expect(screen.getByRole('note').textContent).toContain(
      'Sendero GR-92. En Portmán termina la etapa 3 y empieza la 4.',
    )
    expect(
      screen
        .getByRole('link', { name: 'Ver las etapas del sendero' })
        .getAttribute('href'),
    ).toBe('/gr-92')
  })

  it('renders nothing for a beach the guide does not name', () => {
    const { container } = render(<Gr92Notice beachCode="648" />)

    expect(container.innerHTML).toBe('')
  })
})
