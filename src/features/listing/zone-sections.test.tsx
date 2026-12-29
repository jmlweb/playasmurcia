import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { LocaleProvider } from '@/i18n/locale-context'

import { ZoneSections } from './zone-sections'

const beaches = [
  { code: '657', name: 'Playa Isla Plana', zone: 'isla-plana' },
  { code: '528', name: 'Playa de Los Alemanes' },
  { code: '518', name: 'Cala Reona', zone: 'cabo-de-palos' },
  { code: '656', name: 'Playa La Caleta', zone: 'isla-plana' },
]

const renderSections = (list = beaches) =>
  render(
    <ZoneSections
      beaches={list}
      renderBeach={(beach) => <span>{beach.name}</span>}
    />,
  )

describe('ZoneSections', () => {
  it('renders one section per zone in coastal order, beaches without zone last', () => {
    renderSections()
    const headings = screen
      .getAllByRole('heading', { level: 2 })
      .map((heading) => heading.textContent)
    expect(headings).toEqual(['Cabo de Palos', 'Isla Plana', 'Otras playas'])
  })

  it('keeps the incoming order inside each zone and shows the count', () => {
    renderSections()
    const section = screen.getByRole('region', { name: 'Isla Plana' })
    expect(
      within(section)
        .getAllByRole('listitem')
        .map((item) => item.textContent),
    ).toEqual(['Playa Isla Plana', 'Playa La Caleta'])
    expect(within(section).getByText('2 playas')).toBeTruthy()
    const capeSection = screen.getByRole('region', { name: 'Cabo de Palos' })
    expect(within(capeSection).getByText('1 playa')).toBeTruthy()
  })

  it('gives a zone as many columns as it has beaches, so short zones share a row', () => {
    renderSections([
      ...beaches,
      ...['1', '2', '3'].map((code) => ({
        code,
        name: `Cala ${code}`,
        zone: 'calblanque',
      })),
    ])
    const spanOf = (name: string) =>
      screen.getByRole('region', { name }).className

    expect(spanOf('Cabo de Palos')).not.toContain('col-span')
    expect(spanOf('Isla Plana')).toContain('sm:col-span-2')
    expect(spanOf('Isla Plana')).not.toContain('xl:col-span-3')
    expect(spanOf('Calblanque')).toContain('xl:col-span-3')
  })

  it('folds the beaches after the third of a long zone into a native disclosure', () => {
    renderSections(
      Array.from({ length: 7 }, (_, index) => ({
        code: String(index),
        name: `Cala ${String(index + 1)}`,
        zone: 'calblanque',
      })),
    )
    const section = screen.getByRole('region', { name: 'Calblanque' })
    const disclosure = section.querySelector('details')
    if (!disclosure) throw new Error('The long zone has no disclosure')

    expect(disclosure.open).toBe(false)
    expect(
      within(disclosure).getByText('Ver 4 playas más de Calblanque'),
    ).toBeTruthy()
    expect(
      [...disclosure.querySelectorAll('li')].map((item) => item.textContent),
    ).toEqual(['Cala 4', 'Cala 5', 'Cala 6', 'Cala 7'])
    // Every beach is in the document, folded or not
    expect(
      [...section.querySelectorAll('li')].map((item) => item.textContent),
    ).toEqual(
      Array.from({ length: 7 }, (_, index) => `Cala ${String(index + 1)}`),
    )
    expect(within(section).getByText('7 playas')).toBeTruthy()
  })

  it('shows a zone whole when folding would hide fewer than three beaches', () => {
    renderSections(
      Array.from({ length: 5 }, (_, index) => ({
        code: String(index),
        name: `Cala ${String(index + 1)}`,
        zone: 'calblanque',
      })),
    )
    const section = screen.getByRole('region', { name: 'Calblanque' })

    expect(section.querySelector('details')).toBeNull()
    expect(section.querySelectorAll('li')).toHaveLength(5)
  })
})

describe('ZoneSections in English', () => {
  it('keeps zone names and translates the count, the fold and the fallback heading', () => {
    render(
      <LocaleProvider locale="en">
        <ZoneSections
          beaches={[
            ...Array.from({ length: 7 }, (_, index) => ({
              code: `c${index}`,
              name: `Beach ${index}`,
              zone: 'isla-plana',
            })),
            { code: 'x', name: 'Playa de Los Alemanes' },
          ]}
          renderBeach={(beach) => <span>{beach.name}</span>}
        />
      </LocaleProvider>,
    )

    expect(
      screen
        .getAllByRole('heading', { level: 2 })
        .map((heading) => heading.textContent),
    ).toEqual(['Isla Plana', 'Other beaches'])
    const section = screen.getByRole('region', { name: 'Isla Plana' })
    expect(within(section).getByText('7 beaches')).toBeTruthy()
    expect(
      within(section).getByText('Show 4 more beaches in Isla Plana'),
    ).toBeTruthy()
    expect(
      within(section).getByText('Show fewer beaches in Isla Plana'),
    ).toBeTruthy()
    expect(
      within(screen.getByRole('region', { name: 'Other beaches' })).getByText(
        '1 beach',
      ),
    ).toBeTruthy()
  })
})
