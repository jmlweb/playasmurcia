import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { LocaleProvider } from '@/i18n/locale-context'

import type { BaseCardData } from './base-card'

import { BaseCard } from './base-card'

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

const base: BaseCardData = {
  id: 'la-manga',
  name: 'La Manga del Mar Menor',
  summary: 'Una franja de arena entre dos mares. Muchas playas a pie de calle.',
  goodFor: ['ninos', 'ambiente'],
  beachCount: 31,
  mediterraneanCount: 13,
  marMenorCount: 18,
  lifeguardedCount: 17,
  counts: [{ label: 'Familiares', count: 23 }],
  train: undefined,
  municipalities: [
    { name: 'San Javier', slug: 'san-javier', touristBeds: 4778 },
    { name: 'Cartagena', slug: 'cartagena', touristBeds: undefined },
  ],
  topBeaches: [{ name: 'Playa del Pedrucho', slug: 'playa-del-pedrucho' }],
  cover: {
    picture: 'pedrucho_g.jpg',
    beachName: 'Playa Ensenada del Esparto',
    beachSlug: 'playa-ensenada-del-esparto',
  },
}

const hrefOf = (name: string) =>
  screen.getByRole('link', { name }).getAttribute('href')

describe('BaseCard', () => {
  it('leads with the first sentence, who it suits and three figures', () => {
    render(<BaseCard base={base} />)

    expect(
      screen.getByRole('heading', { name: 'La Manga del Mar Menor' }),
    ).toBeTruthy()
    expect(screen.getByText('Con niños pequeños')).toBeTruthy()
    expect(screen.getByText('Playa con ambiente')).toBeTruthy()
    expect(
      screen.getByText('Una franja de arena entre dos mares.'),
    ).toBeTruthy()
    expect(screen.getByText('31')).toBeTruthy()
    expect(screen.getByText('17')).toBeTruthy()
    expect(screen.getAllByText('23').length).toBeGreaterThan(0)
  })

  it('keeps the rest of the summary and the sea split in the disclosure', () => {
    const { container } = render(<BaseCard base={base} />)

    const details = container.querySelector('details')
    expect(details?.textContent).toContain('Muchas playas a pie de calle.')
    expect(details?.textContent).toContain(
      'Mar: 13 en el Mediterráneo y 18 en el Mar Menor.',
    )
  })

  it('captions the photo with a link to its beach', () => {
    render(<BaseCard base={base} />)

    expect(
      screen.getByRole('img', { name: 'Playa Ensenada del Esparto' }),
    ).toBeTruthy()
    expect(hrefOf('Playa Ensenada del Esparto')).toBe(
      '/playas/playa-ensenada-del-esparto',
    )
  })

  it('shows no photo or caption for a base without a cover', () => {
    render(<BaseCard base={{ ...base, cover: undefined }} />)

    expect(screen.queryByRole('img')).toBeNull()
  })

  it('is the target of the quick-list anchor', () => {
    const { container } = render(<BaseCard base={base} />)

    expect(container.querySelector('#la-manga')).not.toBeNull()
  })

  it('links to its municipalities and first beaches', () => {
    render(<BaseCard base={base} />)

    expect(hrefOf('Playas de San Javier')).toBe('/municipios/san-javier')
    expect(hrefOf('Playas de Cartagena')).toBe('/municipios/cartagena')
    expect(hrefOf('Playa del Pedrucho')).toBe('/playas/playa-del-pedrucho')
  })

  it('states tourist beds only for municipalities that have the figure', () => {
    render(<BaseCard base={base} />)

    expect(
      screen.getByText(
        'Plazas en viviendas turísticas: 4778 en todo el municipio de San Javier.',
      ),
    ).toBeTruthy()
  })

  it('names a single sea and the train station when there is one', () => {
    render(
      <BaseCard
        base={{
          ...base,
          mediterraneanCount: 0,
          train: { station: 'Los Nietos', distanceMeters: 285 },
        }}
      />,
    )

    expect(screen.getByText('Mar: Mar Menor.')).toBeTruthy()
    expect(
      screen.getByText(
        'Tren: estación de Cercanías Los Nietos, a unos 300 m de la playa más cercana.',
      ),
    ).toBeTruthy()
  })
})

describe('BaseCard in English', () => {
  it('translates its labels and formats numbers the English way', () => {
    const { container } = render(
      <LocaleProvider locale="en">
        <BaseCard
          base={{
            ...base,
            train: { station: 'Los Nietos', distanceMeters: 1640 },
          }}
        />
      </LocaleProvider>,
    )

    expect(screen.getByText('With small children')).toBeTruthy()
    expect(screen.getByText('With a lifeguard')).toBeTruthy()
    expect(hrefOf('Beaches in San Javier')).toBe('/municipios/san-javier')
    const details = container.querySelector('details')
    expect(details?.textContent).toContain(
      'Sea: 13 on the Mediterranean and 18 on the Mar Menor.',
    )
    expect(details?.textContent).toContain(
      'Train: Los Nietos Cercanías station, about 1.6 km from the nearest beach.',
    )
    expect(
      screen.getByText(
        'Beds in tourist housing: 4,778 across the whole municipality of San Javier.',
      ),
    ).toBeTruthy()
    expect(details?.textContent).not.toMatch(/Mar:|Tren:|Plazas/)
  })
})
