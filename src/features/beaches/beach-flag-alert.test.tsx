import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import type { BeachStatus112 } from '@/lib/beach-status-112'

import { LocaleProvider } from '@/i18n/locale-context'

import { BeachFlagAlert } from './beach-flag-alert'

const data: BeachStatus112 = {
  flag: 'ROJA',
  seaState: 'MALO',
  date: '15/08/2026',
  time: '10:00',
  isOffSeason: false,
}

describe('BeachFlagAlert', () => {
  it('announces a red flag with its source and alternatives', () => {
    render(
      <BeachFlagAlert hasNearbyBeaches state={{ status: 'success', data }} />,
    )
    expect(screen.getByRole('alert').textContent).toContain(
      'Bandera roja: baño prohibido',
    )
    expect(
      screen
        .getByRole('link', { name: 'Ver playas cercanas' })
        .getAttribute('href'),
    ).toBe('#playas-cercanas')
  })

  it('announces a closed beach', () => {
    render(
      <BeachFlagAlert
        hasNearbyBeaches={false}
        state={{
          status: 'success',
          data: { ...data, flag: 'PLAYA CERRADA' },
        }}
      />,
    )
    expect(screen.getByText('Playa cerrada')).toBeTruthy()
    expect(screen.queryByRole('link')).toBeNull()
  })

  it('stays quiet for other flags and off season', () => {
    const { container, rerender } = render(
      <BeachFlagAlert
        hasNearbyBeaches
        state={{ status: 'success', data: { ...data, flag: 'VERDE' } }}
      />,
    )
    expect(container.firstChild).toBeNull()
    rerender(
      <BeachFlagAlert
        hasNearbyBeaches
        state={{ status: 'success', data: { ...data, isOffSeason: true } }}
      />,
    )
    expect(container.firstChild).toBeNull()
  })
})

describe('BeachFlagAlert in English', () => {
  it('announces a red flag with its source and alternatives', () => {
    render(
      <LocaleProvider locale="en">
        <BeachFlagAlert hasNearbyBeaches state={{ status: 'success', data }} />
      </LocaleProvider>,
    )

    const alert = screen.getByRole('alert').textContent
    expect(alert).toContain('Red flag: no swimming')
    expect(alert).toContain(
      'Rough sea. Updated: 15/08/2026 at 10:00. Source: 112 Región de Murcia.',
    )
    expect(
      screen
        .getByRole('link', { name: 'See nearby beaches' })
        .getAttribute('href'),
    ).toBe('#playas-cercanas')
  })
})
