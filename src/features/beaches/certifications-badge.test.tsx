import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { LocaleProvider } from '@/i18n/locale-context'

import { CertificationsBadge } from './certifications-badge'

describe('CertificationsBadge', () => {
  it('renders nothing when no certifications are provided', () => {
    const { container } = render(<CertificationsBadge certifications={[]} />)
    expect(container.firstChild).toBeNull()
  })

  it('renders the certifications heading', () => {
    render(<CertificationsBadge certifications={['blue-flag']} />)
    expect(
      screen.getByRole('heading', { name: 'Certificaciones' }),
    ).toBeTruthy()
  })

  it('renders blue-flag certification', () => {
    render(<CertificationsBadge certifications={['blue-flag']} />)
    expect(screen.getByText('Bandera Azul')).toBeTruthy()
  })

  it('renders q-quality certification', () => {
    render(<CertificationsBadge certifications={['q-quality']} />)
    expect(screen.getByText('Q de Calidad')).toBeTruthy()
  })

  it('renders ecoplayas certification', () => {
    render(<CertificationsBadge certifications={['ecoplayas']} />)
    expect(screen.getByText('Ecoplayas')).toBeTruthy()
  })

  it('renders multiple certifications', () => {
    render(
      <CertificationsBadge
        certifications={['blue-flag', 'q-quality', 'ecoplayas']}
      />,
    )
    expect(screen.getByText('Bandera Azul')).toBeTruthy()
    expect(screen.getByText('Q de Calidad')).toBeTruthy()
    expect(screen.getByText('Ecoplayas')).toBeTruthy()
  })

  it('shows the season of the newest list and marks an older one as such', () => {
    render(<CertificationsBadge certifications={['blue-flag', 'q-quality']} />)
    expect(screen.getByText('Temporada 2026')).toBeTruthy()
    expect(
      screen.getByText('Dato de 2024, la última lista consultada'),
    ).toBeTruthy()
    expect(screen.queryByText('Temporada 2024')).toBeNull()
  })

  it('omits the season year when it is unknown', () => {
    render(<CertificationsBadge certifications={['ecoplayas']} />)
    expect(screen.queryByText(/^Temporada|^Dato de/)).toBeNull()
  })
})

describe('CertificationsBadge in English', () => {
  it('names the certifications and their season in English', () => {
    render(
      <LocaleProvider locale="en">
        <CertificationsBadge certifications={['blue-flag', 'q-quality']} />
      </LocaleProvider>,
    )
    expect(screen.getByRole('heading', { name: 'Certifications' })).toBeTruthy()
    expect(screen.getByText('Blue Flag')).toBeTruthy()
    expect(screen.getByText('Q for Quality')).toBeTruthy()
    expect(screen.getByText(/^\d{4} season$/)).toBeTruthy()
    expect(
      screen.getByText(/^\d{4} data, from the latest list consulted$/),
    ).toBeTruthy()
  })
})
