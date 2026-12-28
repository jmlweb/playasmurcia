import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Navbar } from './navbar'

const useRouterState = vi.hoisted(() => vi.fn())
const navigate = vi.hoisted(() => vi.fn())
const routerLocation = vi.hoisted(() => ({ pathname: '/' }))

vi.mock('@tanstack/react-router', () => ({
  useRouterState,
  useNavigate: () => navigate,
  // Like the real Link, marks an exact path match current after the caller's
  // props and ignores the hash
  Link: ({
    children,
    to,
    params: _params,
    activeOptions: _activeOptions,
    hash: _hash,
    ...props
  }: React.ComponentProps<'a'> & {
    to: string
    params?: unknown
    activeOptions?: unknown
    hash?: string
  }) => {
    const current =
      routerLocation.pathname === to ? 'page' : props['aria-current']
    return (
      <a href={to} {...props} aria-current={current}>
        {children}
      </a>
    )
  },
}))

const navData = {
  municipalities: [{ name: 'Cartagena', slug: 'cartagena', beachCount: 69 }],
  characteristics: [
    {
      label: 'Mar Menor',
      slug: 'mar-menor',
      href: '/colecciones/mar-menor',
      count: 43,
    },
    {
      label: 'Nudista',
      slug: 'nudista',
      href: '/colecciones/nudista',
      count: 1,
    },
  ],
}

// dom-accessibility-api joins inline nodes without the spaces browsers keep
const joinedName = (...words: string[]) => new RegExp(`^${words.join('\\s?')}$`)

const openMenu = () => {
  fireEvent.click(screen.getByRole('button', { name: 'Abrir menú' }))
}

const getMenu = () => {
  const menu = document.getElementById('mobile-menu')
  if (!menu) throw new Error('Mobile menu is not open')
  return menu
}

const renderNavbar = (pathname = '/') => {
  routerLocation.pathname = pathname
  useRouterState.mockImplementation(
    ({
      select,
    }: {
      select: (state: { location: { pathname: string } }) => unknown
    }) => select({ location: { pathname } }),
  )
  return render(
    <>
      <Navbar navData={navData} />
      <div id="main-content" />
    </>,
  )
}

describe('Navbar', () => {
  beforeEach(() => {
    vi.stubGlobal('matchMedia', () => ({
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }))
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    navigate.mockReset()
  })

  it('names the primary navigation inside a banner', () => {
    renderNavbar()
    expect(
      screen.getByRole('banner').querySelector('nav[aria-label="Principal"]'),
    ).toBeTruthy()
  })

  it.each([
    ['/playas/cala-cortina', 'Todas las playas', 'true'],
    ['/explorar', 'Todas las playas', 'page'],
    ['/municipios', 'Municipios', 'page'],
    ['/municipios/cartagena', 'Municipios', 'true'],
  ])('marks the section of %s as current', (pathname, label, current) => {
    renderNavbar(pathname)
    expect(screen.getByRole('link', { name: label }).ariaCurrent).toBe(current)
  })

  it('exposes a single current item on the explorer', () => {
    renderNavbar('/explorar')
    const current = screen
      .getByRole('banner')
      .querySelectorAll('[aria-current]')
    expect([...current].map((el) => el.textContent)).toEqual([
      'Todas las playas',
    ])
    expect(
      screen.getByRole('link', { name: 'Buscar playas' }).ariaCurrent,
    ).toBeNull()
  })

  it('names the collections trigger and marks it inside its section', () => {
    renderNavbar('/colecciones/mar-menor')
    expect(
      screen.getByRole('button', { name: 'Colecciones' }).ariaCurrent,
    ).toBe('true')
  })

  it('names the collections popover after its trigger', async () => {
    renderNavbar()
    fireEvent.click(screen.getByRole('button', { name: 'Colecciones' }))
    expect(
      await screen.findByRole('dialog', { name: 'Colecciones' }),
    ).toBeTruthy()
  })

  it('reads the collection counts with their unit', async () => {
    renderNavbar()
    fireEvent.click(screen.getByRole('button', { name: 'Colecciones' }))
    const dialog = await screen.findByRole('dialog', { name: 'Colecciones' })
    expect(
      within(dialog).getByRole('link', {
        name: joinedName('Mar Menor', '43', 'playas'),
      }),
    ).toBeTruthy()
    expect(
      within(dialog).getByRole('link', {
        name: joinedName('Nudista', '1', 'playa'),
      }),
    ).toBeTruthy()
  })

  it('closes the collections popover when one of its links is clicked', async () => {
    renderNavbar()
    fireEvent.click(screen.getByRole('button', { name: 'Colecciones' }))
    const dialog = await screen.findByRole('dialog', { name: 'Colecciones' })
    const link = within(dialog).getByRole('link', { name: /^Mar Menor/ })
    link.addEventListener('click', (event) => {
      event.preventDefault()
    })
    fireEvent.click(link)
    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: 'Colecciones' })).toBeNull()
    })
  })

  it('closes the guides popover when the path changes', async () => {
    const { rerender } = renderNavbar('/')
    fireEvent.click(screen.getByRole('button', { name: 'Guías' }))
    await screen.findByRole('dialog', { name: 'Guías' })
    useRouterState.mockImplementation(
      ({
        select,
      }: {
        select: (state: { location: { pathname: string } }) => unknown
      }) => select({ location: { pathname: '/gr-92' } }),
    )
    rerender(
      <>
        <Navbar navData={navData} />
        <div id="main-content" />
      </>,
    )
    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: 'Guías' })).toBeNull()
    })
  })

  it('does not treat a shared prefix as the same section', () => {
    renderNavbar('/playas-raras')
    expect(
      screen.getByRole('link', { name: 'Todas las playas' }).ariaCurrent,
    ).toBeNull()
  })

  it('exposes the menu state on the toggle', () => {
    renderNavbar()
    const toggle = screen.getByRole('button', { name: 'Abrir menú' })
    expect(toggle.getAttribute('aria-expanded')).toBe('false')
    fireEvent.click(toggle)
    expect(toggle.getAttribute('aria-expanded')).toBe('true')
    expect(document.getElementById('mobile-menu')).toBeTruthy()
  })

  it('locks the page behind the open menu and releases it on Esc', () => {
    renderNavbar()
    const toggle = screen.getByRole('button', { name: 'Abrir menú' })
    const page = document.getElementById('main-content')
    fireEvent.click(toggle)
    expect(document.documentElement.style.overflow).toBe('hidden')
    expect(page?.hasAttribute('inert')).toBe(true)

    fireEvent.keyDown(document, { key: 'Escape' })
    expect(document.getElementById('mobile-menu')).toBeNull()
    expect(document.documentElement.style.overflow).toBe('')
    expect(page?.hasAttribute('inert')).toBe(false)
    expect(document.activeElement).toBe(toggle)
  })

  it('lists collections with their index on phones, without municipalities', () => {
    renderNavbar()
    openMenu()
    fireEvent.click(
      within(getMenu()).getByRole('button', { name: 'Colecciones' }),
    )
    const links = within(getMenu())
      .getAllByRole('link')
      .map((link) => link.getAttribute('href'))
    expect(links).toContain('/colecciones')
    expect(links).toContain('/colecciones/$slug')
    expect(links).not.toContain('/municipios/$slug')
    expect(
      within(getMenu()).getByRole('link', {
        name: joinedName('Mar Menor', '43', 'playas'),
      }),
    ).toBeTruthy()
    expect(
      within(getMenu()).getByRole('link', {
        name: joinedName('Nudista', '1', 'playa'),
      }),
    ).toBeTruthy()
  })

  it('opens the phone collections group inside its section', () => {
    renderNavbar('/colecciones')
    openMenu()
    const toggle = within(getMenu()).getByRole('button', {
      name: 'Colecciones',
    })
    expect(toggle.getAttribute('aria-expanded')).toBe('true')
    expect(toggle.ariaCurrent).toBe('true')
  })

  it('keeps the phone collections group closed elsewhere', () => {
    renderNavbar('/municipios')
    openMenu()
    expect(
      within(getMenu())
        .getByRole('button', { name: 'Colecciones' })
        .getAttribute('aria-expanded'),
    ).toBe('false')
  })

  it.each(['/cuando-ir', '/donde-alojarse', '/gr-92'])(
    'marks the guides trigger on %s and leaves it unmarked elsewhere',
    (pathname) => {
      const { unmount } = renderNavbar(pathname)
      expect(screen.getByRole('button', { name: 'Guías' }).ariaCurrent).toBe(
        'true',
      )
      unmount()
      renderNavbar('/colecciones')
      expect(
        screen.getByRole('button', { name: 'Guías' }).ariaCurrent,
      ).toBeNull()
    },
  )

  it('lists the three guides in the guides popover', async () => {
    renderNavbar('/gr-92')
    fireEvent.click(screen.getByRole('button', { name: 'Guías' }))
    const popover = await screen.findByRole('dialog', { name: 'Guías' })
    const links = within(popover).getAllByRole('link')
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/cuando-ir',
      '/donde-alojarse',
      '/gr-92',
    ])
    expect(links.map((link) => link.ariaCurrent)).toEqual([null, null, 'page'])
  })

  it('opens the phone guides group inside its section', () => {
    renderNavbar('/cuando-ir')
    openMenu()
    const menu = within(getMenu())
    const toggle = menu.getByRole('button', { name: 'Guías' })
    expect(toggle.getAttribute('aria-expanded')).toBe('true')
    expect(menu.getByRole('link', { name: 'Cuándo ir' }).ariaCurrent).toBe(
      'page',
    )
    expect(
      menu
        .getByRole('button', { name: 'Colecciones' })
        .getAttribute('aria-expanded'),
    ).toBe('false')
  })

  describe('search', () => {
    const scrollIntoView = vi.fn()

    const renderExplorer = () => {
      renderNavbar('/explorar')
      const input = document.createElement('input')
      input.id = 'buscar'
      input.scrollIntoView = scrollIntoView
      document.getElementById('main-content')?.append(input)
      return input
    }

    it('brings the input into view before focusing it on the explorer', () => {
      const input = renderExplorer()
      const notPrevented = fireEvent.click(
        screen.getByRole('link', { name: 'Buscar playas' }),
      )
      expect(scrollIntoView).toHaveBeenCalledWith({ block: 'center' })
      expect(document.activeElement).toBe(input)
      expect(notPrevented).toBe(false)
    })

    it('closes the menu first so the input is no longer inert', () => {
      const input = renderExplorer()
      openMenu()
      expect(input.closest('[inert]')).toBeTruthy()
      fireEvent.click(screen.getByRole('link', { name: 'Buscar playas' }))
      expect(document.getElementById('mobile-menu')).toBeNull()
      expect(input.closest('[inert]')).toBeNull()
      expect(document.activeElement).toBe(input)
    })

    it('navigates through the router from any other page', () => {
      renderNavbar('/municipios')
      const notPrevented = fireEvent.click(
        screen.getByRole('link', { name: 'Buscar playas' }),
      )
      expect(notPrevented).toBe(false)
      expect(navigate).toHaveBeenCalledWith({ to: '/explorar', hash: 'buscar' })
    })

    it('leaves modified clicks to the browser', () => {
      renderNavbar('/municipios')
      const notPrevented = fireEvent.click(
        screen.getByRole('link', { name: 'Buscar playas' }),
        { metaKey: true },
      )
      expect(notPrevented).toBe(true)
      expect(navigate).not.toHaveBeenCalled()
    })
  })

  describe('today link', () => {
    it('scrolls back to the strip when already on the homepage', () => {
      renderNavbar('/')
      const strip = document.createElement('section')
      strip.id = 'hoy'
      const scrollIntoView = vi.fn()
      strip.scrollIntoView = scrollIntoView
      document.getElementById('main-content')?.append(strip)
      const notPrevented = fireEvent.click(
        within(screen.getByRole('navigation')).getAllByRole('link', {
          name: 'Hoy',
        })[0]!,
      )
      expect(scrollIntoView).toHaveBeenCalled()
      expect(notPrevented).toBe(false)
    })

    it('navigates to the homepage from any other page', () => {
      renderNavbar('/municipios')
      const notPrevented = fireEvent.click(
        screen.getByRole('link', { name: 'Hoy' }),
      )
      expect(notPrevented).toBe(true)
    })
  })

  it('closes the menu when the path changes', () => {
    const { rerender } = renderNavbar('/')
    openMenu()
    useRouterState.mockImplementation(
      ({
        select,
      }: {
        select: (state: { location: { pathname: string } }) => unknown
      }) => select({ location: { pathname: '/municipios' } }),
    )
    rerender(
      <>
        <Navbar navData={navData} />
        <div id="main-content" />
      </>,
    )
    expect(document.getElementById('mobile-menu')).toBeNull()
  })
})
