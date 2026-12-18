import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { FiestaCalendar } from './fiesta-calendar'

describe('FiestaCalendar', () => {
  it('names the months of a fiesta that has no editorial copy', () => {
    render(
      <FiestaCalendar
        fiestas={[
          {
            name: 'Fiesta sin texto',
            level: 'regional',
            months: [6, 7],
            reference: 'BORM n.º 1, 1-01-2026',
            referenceUrl: 'https://www.borm.es/',
          },
        ]}
        ineCode="30003"
        linkClass=""
        locale="es"
      />,
    )
    expect(screen.getByText('Junio, julio')).toBeTruthy()
  })
})
