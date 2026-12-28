import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { LocaleProvider } from '@/i18n/locale-context'

import { MunicipalityFactsPanel } from './municipality-facts-panel'

describe('MunicipalityFactsPanel', () => {
  it('shows population, appraised value and offices with sources', () => {
    render(<MunicipalityFactsPanel ineCode="30035" name="San Javier" />)
    expect(screen.getByText('36.524 habitantes')).toBeTruthy()
    expect(screen.getByText('1.952,8 €/m²', { selector: 'dd' })).toBeTruthy()
    expect(screen.getByText(/no es un precio de venta/)).toBeTruthy()
    expect(
      screen.getByRole('link', { name: /INE, cifras oficiales/ }),
    ).toBeTruthy()
    expect(
      screen.getByRole('link', { name: 'Turismo San Javier' }),
    ).toBeTruthy()
  })

  it('shows income and tourist housing with their reference periods', () => {
    render(<MunicipalityFactsPanel ineCode="30035" name="San Javier" />)
    expect(screen.getByText('Renta neta media por persona (2024)')).toBeTruthy()
    expect(screen.getByText('13.199 €', { selector: 'dd' })).toBeTruthy()
    expect(screen.getByText('Viviendas turísticas (mayo de 2026)')).toBeTruthy()
    expect(screen.getByText('940 viviendas')).toBeTruthy()
    expect(screen.getByText(/4.778 plazas, el 2,27 % del parque/)).toBeTruthy()
    expect(
      screen.getByRole('link', { name: /Atlas de Distribución de Renta/ }),
    ).toBeTruthy()
  })

  it('omits the appraised value when the municipality has none', () => {
    render(
      <MunicipalityFactsPanel ineCode="30036" name="San Pedro del Pinatar" />,
    )
    expect(screen.getByText('29.674 habitantes')).toBeTruthy()
    expect(screen.queryByText(/Valor tasado/)).toBeNull()
    expect(screen.queryByText(/Oficina de turismo/)).toBeNull()
  })

  it('renders nothing for an unknown municipality', () => {
    const { container } = render(
      <MunicipalityFactsPanel ineCode="00000" name="Nowhere" />,
    )
    expect(container.innerHTML).toBe('')
  })

  it('lists the summer urgent-care points with the dates the note gives', () => {
    render(<MunicipalityFactsPanel ineCode="30902" name="Los Alcázares" />)
    expect(
      screen.getByRole('heading', {
        name: 'Urgencias sanitarias en el verano de 2026',
      }),
    ).toBeTruthy()
    expect(screen.getByText('UME de Los Alcázares')).toBeTruthy()
    expect(
      screen.getByText(/Del 26 de junio de 2026 al 18 de octubre de 2026\./),
    ).toBeTruthy()
    expect(
      screen.getByText(/previsto hasta el 30 de septiembre de 2026/),
    ).toBeTruthy()
    expect(
      screen
        .getByRole('link', {
          name: /Servicio Murciano de Salud, nota de prensa/,
        })
        .getAttribute('href'),
    ).toMatch(/^https:\/\/www\.murciasalud\.es\//)
  })

  it('shows each fiesta with its level and the gazette that declared it', () => {
    render(<MunicipalityFactsPanel ineCode="30035" name="San Javier" />)
    const heading = screen.getByRole('heading', {
      name: 'Fiestas de interés turístico',
    })
    const list = heading.parentElement
    if (!list) throw new Error('The fiestas block has no container')
    const items = within(list).getAllByRole('listitem')
    expect(
      items.map((item) => item.querySelector('div:first-child')?.textContent),
    ).toEqual([
      'Festival Internacional de Jazz de San JavierInterés Turístico NacionalConciertos nocturnos de jazz, blues y soul en el auditorio del Parque Almansa.Declaración: BOE n.º 202, 21-08-2018',
      'Festival de Teatro, Música y DanzaInterés Turístico RegionalTeatro, música y danza al aire libre en el auditorio del Parque Almansa.Declaración: BORM n.º 73, 28-03-1995',
      'Romería de San Blas (Santiago de la Ribera)Interés Turístico RegionalRomería en honor a san Blas en Santiago de la Ribera.Declaración: BORM n.º 102, 5-05-2004',
    ])
    expect(
      items.map((item) => item.querySelector('div:last-child')?.textContent),
    ).toEqual([
      'Finales de junio y julioEFMAMJJASOND',
      'AgostoEFMAMJJASOND',
      'En torno al 3 de febreroEFMAMJJASOND',
    ])
    expect(
      [...items[0]!.querySelectorAll('.bg-ocean-600')].map(
        (cell) => cell.textContent,
      ),
    ).toEqual(['J', 'J'])
    expect(
      screen
        .getByRole('link', { name: 'BOE n.º 202, 21-08-2018' })
        .getAttribute('href'),
    ).toBe('https://www.boe.es/buscar/doc.php?id=BOE-A-2018-11767')
    expect(
      screen.getByRole('link', { name: /Instituto de Turismo de la Región/ }),
    ).toBeTruthy()
  })

  it('shows no fiestas block for Mazarrón, which has none declared', () => {
    render(<MunicipalityFactsPanel ineCode="30026" name="Mazarrón" />)
    expect(screen.getByText('35.449 habitantes')).toBeTruthy()
    expect(screen.queryByText('Fiestas de interés turístico')).toBeNull()
    expect(screen.queryByText(/Interés Turístico/)).toBeNull()
  })

  it('renders the figures, periods and notes in English', () => {
    render(
      <LocaleProvider locale="en">
        <MunicipalityFactsPanel ineCode="30035" name="San Javier" />
      </LocaleProvider>,
    )
    expect(
      screen.getByRole('region', { name: 'Facts about San Javier' }),
    ).toBeTruthy()
    expect(screen.getByText('36,524 inhabitants')).toBeTruthy()
    expect(screen.getByText('€1,952.8/m²', { selector: 'dd' })).toBeTruthy()
    expect(
      screen.getByText(
        'Average appraised value of free-market housing (Q2 2026)',
      ),
    ).toBeTruthy()
    expect(screen.getByText('€13,199', { selector: 'dd' })).toBeTruthy()
    expect(screen.getByText('Tourist dwellings (May 2026)')).toBeTruthy()
    expect(screen.getByText('940 dwellings')).toBeTruthy()
    expect(
      screen.getByText(/4,778 beds, 2.27% of the housing stock/),
    ).toBeTruthy()
    expect(screen.getAllByText('Regional Tourist Interest')).toHaveLength(2)
    expect(screen.getByText(/\(updated in September 2026\)/)).toBeTruthy()
    expect(screen.getByText(/due to run until 30 September 2026/)).toBeTruthy()
    expect(screen.getByText('San Javier SUAP')).toBeTruthy()
    expect(screen.queryByText(/Fuente|habitantes|viviendas/)).toBeNull()
  })

  it('ranks the coastal municipalities and marks the one on the page', () => {
    render(<MunicipalityFactsPanel ineCode="30035" name="San Javier" />)
    const chart = screen.getByRole('list', {
      name: 'Renta por persona en los municipios costeros',
    })
    const rows = within(chart).getAllByRole('listitem')
    expect(rows.map((row) => row.textContent)).toEqual([
      'Cartagena13.902 €',
      'San Javier13.199 €',
      'Águilas12.379 €',
      'Lorca12.250 €',
      'San Pedro del Pinatar11.622 €',
      'Los Alcázares11.395 €',
      'Mazarrón11.320 €',
      'La Unión11.267 €',
    ])
    expect(
      rows
        .filter((row) => row.getAttribute('aria-current') === 'true')
        .map((row) => row.textContent),
    ).toEqual(['San Javier13.199 €'])
    expect(screen.getByText('Media nacional: 15.948 €')).toBeTruthy()
  })

  it('draws only the municipalities that have an appraised value', () => {
    render(<MunicipalityFactsPanel ineCode="30003" name="Águilas" />)
    const chart = screen.getByRole('list', {
      name: 'Valor tasado en los municipios costeros',
    })
    expect(within(chart).getAllByRole('listitem')).toHaveLength(5)
    expect(screen.getByText('Media regional: 1.350,1 €/m²')).toBeTruthy()
  })
})
