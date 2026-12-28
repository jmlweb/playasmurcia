import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import type { CoastChartData } from '@/lib/coast-chart'

import { LocaleProvider } from '@/i18n/locale-context'

import { CoastChart } from './coast-chart'

vi.mock('@tanstack/react-router', () => ({
  Link: ({
    children,
    params,
    to: _to,
    ...props
  }: {
    children: React.ReactNode
    params: { slug: string }
    to: string
  }) => (
    <a href={`/municipios/${params.slug}`} {...props}>
      {children}
    </a>
  ),
  useNavigate: () => vi.fn(),
}))

const chart: CoastChartData = {
  width: 1000,
  height: 600,
  beaches: [
    {
      slug: 'playa-a',
      code: '1',
      name: 'Playa A',
      municipality: 'aguilas',
      sea: 'mar-mediterraneo',
      x: 100,
      y: 500,
    },
    {
      slug: 'playa-b',
      code: '2',
      name: 'Playa B',
      municipality: 'lorca',
      sea: 'mar-menor',
      x: 300,
      y: 400,
    },
  ],
  municipalities: [
    { slug: 'aguilas', name: 'Águilas', beachCount: 1, x: 100, y: 500 },
    { slug: 'lorca', name: 'Lorca', beachCount: 2, x: 300, y: 400 },
  ],
  seas: [{ name: 'Mar Menor', x: 900, y: 100, isStacked: true }],
  meridians: [{ at: 200, label: '1° 30′ O' }],
  parallels: [{ at: 300, label: '37° 30′ N' }],
  scaleBar: { length: 120, label: '10 km' },
}

describe('CoastChart', () => {
  it('links each municipality with its beach count', () => {
    render(<CoastChart chart={chart} onActiveMunicipalityChange={vi.fn()} />)
    expect(
      screen
        .getByRole('link', { name: 'Águilas 1 playa' })
        .getAttribute('href'),
    ).toBe('/municipios/aguilas')
    expect(
      screen.getByRole('link', { name: 'Lorca 2 playas' }).getAttribute('href'),
    ).toBe('/municipios/lorca')
  })

  it('reports the municipality under focus and clears it on blur', () => {
    const onChange = vi.fn()
    render(<CoastChart chart={chart} onActiveMunicipalityChange={onChange} />)
    const link = screen.getByRole('link', { name: /Lorca/ })
    link.focus()
    expect(onChange).toHaveBeenLastCalledWith('lorca')
    link.blur()
    expect(onChange).toHaveBeenLastCalledWith(undefined)
  })

  it('recedes the beaches outside the active municipality', () => {
    const { container } = render(
      <CoastChart
        activeMunicipality="lorca"
        chart={chart}
        onActiveMunicipalityChange={vi.fn()}
      />,
    )
    const [a, b] = container.querySelectorAll('.coast-dot')
    expect(a!.classList.contains('stroke-ocean-200')).toBe(true)
    expect(b!.classList.contains('stroke-ocean-600')).toBe(true)
  })

  it('recedes the beaches outside the active sea', () => {
    const { container } = render(
      <CoastChart
        activeSea="mar-menor"
        chart={chart}
        onActiveMunicipalityChange={vi.fn()}
      />,
    )
    const [a, b] = container.querySelectorAll('.coast-dot')
    expect(a!.classList.contains('stroke-ocean-200')).toBe(true)
    expect(b!.classList.contains('stroke-ocean-600')).toBe(true)
  })

  it("colours the dots by today's flag and greys the beaches without one", () => {
    const { container } = render(
      <CoastChart
        beachFlags={{ '1': 'ROJA' }}
        chart={chart}
        onActiveMunicipalityChange={vi.fn()}
      />,
    )
    const [a, b] = container.querySelectorAll('.coast-dot')
    expect(a!.classList.contains('stroke-red-500')).toBe(true)
    expect(b!.classList.contains('stroke-gray-400')).toBe(true)
    expect(screen.getByRole('figure').textContent).toContain('bandera de hoy')
  })

  it('describes the chart to screen readers and hides the drawing', () => {
    const { container } = render(
      <CoastChart chart={chart} onActiveMunicipalityChange={vi.fn()} />,
    )
    expect(screen.getByRole('figure').textContent).toContain('2 playas')
    expect(container.querySelector('svg')?.getAttribute('aria-hidden')).toBe(
      'true',
    )
  })

  it('renders the counts and the description in English', () => {
    render(
      <LocaleProvider locale="en">
        <CoastChart
          beachFlags={{ '1': 'ROJA' }}
          chart={chart}
          onActiveMunicipalityChange={vi.fn()}
        />
      </LocaleProvider>,
    )
    expect(screen.getByRole('link', { name: 'Águilas 1 beach' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Lorca 2 beaches' })).toBeTruthy()
    const description = screen.getByRole('figure').textContent
    expect(description).toContain(
      'Chart of the coast of the Region of Murcia with the position of its 2 beaches',
    )
    expect(description).toContain('the colour of its flag today')
  })
})
