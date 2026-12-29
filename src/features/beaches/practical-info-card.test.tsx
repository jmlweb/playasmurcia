import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { LocaleProvider } from '@/i18n/locale-context'

import { PracticalInfoCard } from './practical-info-card'

describe('PracticalInfoCard', () => {
  it('renders nothing when no data is provided', () => {
    const { container } = render(<PracticalInfoCard />)
    expect(container.firstChild).toBeNull()
  })

  it('renders the heading when any data is present', () => {
    render(<PracticalInfoCard length={500} />)
    expect(
      screen.getByRole('heading', { name: 'Información práctica' }),
    ).toBeTruthy()
  })

  it('renders length with meters unit without a disclosure', () => {
    render(<PracticalInfoCard length={750} />)
    expect(screen.getByText('750 m')).toBeTruthy()
    expect(screen.queryByText('Más detalles')).toBeNull()
  })

  it('shows length, shade and orientation without opening anything', () => {
    render(
      <PracticalInfoCard
        length={500}
        naturalShade={false}
        orientation="south"
      />,
    )
    expect(screen.getByText('Longitud')).toBeTruthy()
    expect(screen.getByText('Sombra natural')).toBeTruthy()
    expect(screen.getByText('Orientación')).toBeTruthy()
    expect(document.querySelector('details')).toBeNull()
  })

  it('renders soil type', () => {
    render(<PracticalInfoCard soilType="Arena fina" />)
    expect(screen.getByText('Arena fina')).toBeTruthy()
  })

  it('labels the usual waves apart from today and hides unknown ones', () => {
    render(<PracticalInfoCard length={100} waves="MODERADO" />)
    expect(screen.getByText('Oleaje habitual')).toBeTruthy()
    expect(screen.getByText('Moderado')).toBeTruthy()
  })

  it('stays silent for an undetermined wave value', () => {
    render(<PracticalInfoCard length={100} waves="SIN DETERMINAR" />)
    expect(screen.queryByText('Oleaje habitual')).toBeNull()
  })

  it('groups the decision facts apart from the description of the beach', () => {
    render(<PracticalInfoCard dogFriendly lifeguard length={4531} />)
    expect(screen.getByRole('heading', { name: 'Antes de ir' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'La playa' })).toBeTruthy()
    expect(screen.getByText('Socorrista en temporada')).toBeTruthy()
    expect(screen.getByText('Se admiten perros')).toBeTruthy()
    expect(screen.getByText('4,5 km')).toBeTruthy()
  })

  it('lists the lifeguard periods with the year and the source', () => {
    render(
      <PracticalInfoCard
        lifeguard
        lifeguardSeason={{
          periods: [
            { dates: 'Semana Santa' },
            { dates: 'Julio y agosto', hours: '11:30–19:30' },
          ],
        }}
      />,
    )
    expect(screen.getByText('Socorrista en la temporada 2026')).toBeTruthy()
    // The hours answer the question, so the yes/no row is not repeated
    expect(screen.queryByText('Socorrista en temporada')).toBeNull()
    expect(screen.getByText('Semana Santa')).toBeTruthy()
    expect(screen.getByText('Julio y agosto: 11:30–19:30')).toBeTruthy()
    expect(
      screen.getByRole('link', { name: 'Operativo 2026 del Plan COPLA' }),
    ).toBeTruthy()
  })

  it('hides the lifeguard periods when the beach is listed without a lifeguard', () => {
    render(
      <PracticalInfoCard
        lifeguard={false}
        lifeguardSeason={{ periods: [{ dates: 'Julio y agosto' }] }}
      />,
    )
    expect(screen.queryByText(/Socorrista en la temporada/)).toBeNull()
    expect(screen.getByText('Socorrista en temporada')).toBeTruthy()
  })

  it('renders orientation', () => {
    render(<PracticalInfoCard orientation="Sur" />)
    expect(screen.getByText('Sur')).toBeTruthy()
  })

  it('renders occupancy level badge', () => {
    render(<PracticalInfoCard occupancyLevel="high" />)
    expect(screen.getByText('Alta')).toBeTruthy()
  })

  it('renders best season as translated names', () => {
    render(<PracticalInfoCard bestSeason={['summer', 'spring']} />)
    expect(screen.getByText('Verano y primavera')).toBeTruthy()
  })

  it('does not render best season when empty array is passed', () => {
    render(<PracticalInfoCard bestSeason={[]} />)
    expect(screen.queryByText('Mejor temporada')).toBeNull()
  })

  it('renders badges when only badge data is present', () => {
    render(<PracticalInfoCard childSafe waterQuality="excellent" />)
    expect(screen.queryByText('Más detalles')).toBeNull()
  })

  it('renders both badges and details when both types of data exist', () => {
    render(
      <PracticalInfoCard length={500} occupancyLevel="low" waves="Moderado" />,
    )
    expect(screen.getByText('Baja')).toBeTruthy()
    expect(document.querySelector('details')).toBeNull()
    expect(screen.getByText('500 m')).toBeTruthy()
  })
  it('cites the official source and season under the water quality', () => {
    render(
      <PracticalInfoCard
        length={500}
        waterQuality="good"
        waterQualitySource={{
          season: 2025,
          samplingPointId: 'ES620M0161611',
          samplingPointName: 'PLAYA MAR DE CRISTAL PM1',
          distanceMeters: 120,
          profileUrl: 'https://nayadeciudadano.sanidad.gob.es/profile/16890',
        }}
      />,
    )
    expect(screen.getByText('Buena')).toBeTruthy()
    expect(screen.getByText(/temporada 2025/)).toBeTruthy()
    const link = screen.getByRole('link', { name: /NÁYADE/ })
    expect(link.getAttribute('href')).toBe(
      'https://nayadeciudadano.sanidad.gob.es/profile/16890',
    )
  })

  it('cites the source without a link when the profile URL is missing', () => {
    render(
      <PracticalInfoCard
        length={500}
        waterQuality="excellent"
        waterQualitySource={{
          season: 2025,
          samplingPointId: 'ES620M0161611',
          samplingPointName: 'PLAYA MAR DE CRISTAL PM1',
          distanceMeters: 120,
        }}
      />,
    )
    expect(screen.getByText(/temporada 2025/)).toBeTruthy()
    expect(screen.queryByRole('link')).toBeNull()
  })

  it('shows no water quality when the beach has no official class', () => {
    render(<PracticalInfoCard length={500} />)
    expect(screen.queryByText('Calidad del agua')).toBeNull()
    expect(screen.queryByText(/temporada/)).toBeNull()
  })
})

describe('PracticalInfoCard in English', () => {
  it('labels the facts in English with a decimal point', () => {
    render(
      <LocaleProvider locale="en">
        <PracticalInfoCard
          lifeguard
          accessDifficulty="hard"
          bestSeason={['spring', 'autumn']}
          dogFriendly={false}
          length={1250}
          lifeguardSeason={{
            periods: [
              { dates: 'Del 1 de julio al 31 de agosto', hours: '11:00–20:00' },
            ],
          }}
          occupancyLevel="high"
          orientation="southeast"
          waterQuality="excellent"
          waterQualitySource={{
            season: 2025,
            samplingPointId: 'ES62000001',
            samplingPointName: 'Punto',
            distanceMeters: 100,
          }}
          waves="TRANQUILO"
        />
      </LocaleProvider>,
    )
    expect(
      screen.getByRole('heading', { name: 'Practical information' }),
    ).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Before you go' })).toBeTruthy()
    expect(screen.getByText(/^Lifeguard in the \d{4} season$/)).toBeTruthy()
    expect(screen.getByText('1 July to 31 August: 11:00–20:00')).toBeTruthy()
    expect(
      screen.getByText(/Dates and hours are approved each year\./),
    ).toBeTruthy()
    expect(screen.getByText('Difficult')).toBeTruthy()
    expect(
      screen.getByText('Dogs allowed').nextElementSibling?.textContent,
    ).toBe('No')
    expect(screen.getByText('High')).toBeTruthy()
    expect(screen.getByText('Excellent')).toBeTruthy()
    expect(
      screen.getByText(/Official EU classification, 2025 season\. Source:/),
    ).toBeTruthy()
    expect(screen.getByText('1.3 km')).toBeTruthy()
    expect(screen.getByText('Calm')).toBeTruthy()
    expect(screen.getByText('Southeast')).toBeTruthy()
    expect(screen.getByText('Spring and autumn')).toBeTruthy()
  })
})
