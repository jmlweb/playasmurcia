import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import type { Beach, Municipality } from '@/types/beach'

import { LocaleProvider } from '@/i18n/locale-context'

import { BeachCard } from './beach-card'

vi.mock('@tanstack/react-router', () => ({
  Link: ({ children, ...props }: { children: React.ReactNode }) => (
    <a {...props}>{children}</a>
  ),
}))

const beach: Beach = {
  code: '001',
  name: 'Playa Test',
  municipality: 0,
  sea: 0,
  coordinates: [37.6, -0.9],
  soilType: 'Arena',
  nudist: false,
  promenade: false,
  anchorageZone: false,
  dogFriendly: false,
  lifeguard: false,
  services: [],
  activities: [],
  description: 'Una playa',
  access: 'Por carretera',
  nearby: [],
  orientation: 'Sur',
  instagramHashtag: '#test',
  recommendationScore: 0,
}
const municipality: Municipality = { name: 'Cartagena', id: '30016' }

function renderCard(props: Partial<React.ComponentProps<typeof BeachCard>>) {
  return render(
    <BeachCard
      beach={beach}
      municipality={municipality}
      slug="playa-test"
      tags={[]}
      {...props}
    />,
  )
}

describe('BeachCard conditions', () => {
  it('shows temperature with wind speed and direction', () => {
    renderCard({
      weather: { temp: 24, icon: 'sunny', windSpeed: 12, windDirection: 'SE' },
    })

    expect(screen.getByText('12 km/h SE')).toBeTruthy()
    expect(
      screen.getByLabelText('Viento 12 kilómetros por hora, dirección SE'),
    ).toBeTruthy()
  })

  it('omits wind when the weather has none', () => {
    renderCard({ weather: { temp: 24, icon: 'sunny' } })

    expect(screen.queryByText(/km\/h/)).toBeNull()
  })

  it.each([
    ['VERDE', 'Bandera verde'],
    ['AMARILLA', 'Bandera amarilla'],
    ['ROJA', 'Bandera roja'],
    ['PLAYA CERRADA', 'Playa cerrada'],
  ] as const)('shows the %s flag', (flag, label) => {
    renderCard({ flag })

    expect(screen.getByText(label)).toBeTruthy()
  })

  it('shows nothing when there is no flag or it is "SIN BANDERA"', () => {
    renderCard({})
    renderCard({ flag: 'SIN BANDERA' })

    expect(screen.queryByText(/Bandera/)).toBeNull()
  })

  it('shows the distance next to the municipality', () => {
    renderCard({ distanceKm: 12.4 })

    expect(screen.getByText(/Cartagena · a 12 km/)).toBeTruthy()
  })

  it('drops the municipality where the page already names it', () => {
    renderCard({ showMunicipality: false })

    expect(screen.queryByText('Cartagena')).toBeNull()
    expect(screen.getByText('Arena')).toBeTruthy()
  })

  it('writes the conditions once, for the phone row and the photo card alike', () => {
    renderCard({ flag: 'ROJA', weather: { temp: 24, icon: 'sunny' } })

    expect(screen.getAllByText('Bandera roja')).toHaveLength(1)
    expect(screen.getAllByText('24°')).toHaveLength(1)
  })

  it('overlays at most 2 tags on the photo and moves extras to the body', () => {
    const tags = ['A', 'B', 'C'].map((name, id) => ({ id, name }))
    const { container } = renderCard({
      beach: { ...beach, pictures: ['x.jpg'], tags: [0, 1, 2] },
      tags: tags as never,
    })

    expect(container.querySelectorAll('li')).toHaveLength(1)
    expect(screen.getByText('C').tagName).toBe('LI')
    expect(screen.getByText('A').tagName).toBe('SPAN')
  })

  it('uses a readable gray-600 metadata line', () => {
    renderCard({})

    expect(screen.getByText('Arena').className).toContain('text-gray-600')
  })

  it('renders an ocean gradient fallback without pictures', () => {
    const { container } = renderCard({})

    expect(container.querySelector('.from-ocean-700')).toBeTruthy()
    expect(container.querySelector('img')).toBeNull()
  })
})

describe('BeachCard in English', () => {
  it('words the distance in English with a decimal point', () => {
    render(
      <LocaleProvider locale="en">
        <BeachCard
          beach={beach}
          distanceKm={1.24}
          municipality={municipality}
          slug="playa-test"
          tags={[]}
        />
      </LocaleProvider>,
    )
    expect(screen.getByText('Cartagena · 1.2 km away')).toBeTruthy()
  })
})
