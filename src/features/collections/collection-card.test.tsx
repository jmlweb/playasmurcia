import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { LocaleProvider } from '@/i18n/locale-context'
import { getCollectionBySlug } from '@/lib/collections'

import { CollectionCard } from './collection-card'
import { collectionCopy } from './collection-copy'

vi.mock('@tanstack/react-router', () => ({
  Link: ({ children, ...props }: { children: React.ReactNode }) => (
    <a {...props}>{children}</a>
  ),
}))

const baseProps = {
  slug: 'bandera-azul',
  title: 'Bandera Azul',
  description: 'Playas con bandera azul',
  beachCount: 1,
}

describe('CollectionCard', () => {
  it('shows title, description and singular count', () => {
    render(<CollectionCard {...baseProps} />)

    expect(screen.getByText('Bandera Azul')).toBeTruthy()
    expect(screen.getByText('Playas con bandera azul')).toBeTruthy()
    expect(screen.getByText(/playa$/)).toBeTruthy()
  })

  it('counts beaches in English', () => {
    render(
      <LocaleProvider locale="en">
        <CollectionCard {...baseProps} beachCount={2} />
      </LocaleProvider>,
    )

    expect(screen.getByText(/beaches$/)).toBeTruthy()
  })

  it('renders a cover image only when a picture is given', () => {
    const { container, rerender } = render(<CollectionCard {...baseProps} />)
    expect(container.querySelector('img')).toBeNull()

    rerender(<CollectionCard {...baseProps} coverPicture="foto.jpg" />)
    expect(container.querySelector('img')).not.toBeNull()
  })
})

describe('collectionCopy', () => {
  const collection = getCollectionBySlug('calas-escondidas')
  if (!collection) throw new Error('The collection fixture is missing')

  it('returns the Spanish copy by default', () => {
    expect(collectionCopy(collection)).toEqual({
      slug: 'calas-escondidas',
      title: collection.title,
      description: collection.description,
      metaDescription: collection.metaDescription,
    })
  })

  it('returns the English copy with the internal Spanish slug', () => {
    expect(collectionCopy(collection, 'en')).toEqual({
      slug: 'calas-escondidas',
      title: 'Hidden coves',
      description: collection.en.description,
      metaDescription: collection.en.metaDescription,
    })
  })
})
