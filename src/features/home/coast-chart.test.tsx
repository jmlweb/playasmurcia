import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import type { CoastChartData } from '@/lib/coast-chart'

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
      name: 'Playa A',
      municipality: 'aguilas',
      x: 100,
      y: 500,
    },
    { slug: 'playa-b', name: 'Playa B', municipality: 'lorca', x: 300, y: 400 },
  ],
  municipalities: [
    { slug: 'aguilas', name: 'Águilas', beachCount: 1, x: 100, y: 500 },
    { slug: 'lorca', name: 'Lorca', beachCount: 2, x: 300, y: 400 },
  ],
  seas: [{ name: 'Mar Menor', x: 900, y: 100 }],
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
    expect(a.classList.contains('stroke-ocean-200')).toBe(true)
    expect(b.classList.contains('stroke-ocean-600')).toBe(true)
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
})
