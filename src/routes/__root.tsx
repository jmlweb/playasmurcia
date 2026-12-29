import { TanStackDevtools } from '@tanstack/react-devtools'
import {
  createRootRouteWithContext,
  type ErrorComponentProps,
  HeadContent,
  Outlet,
  Scripts,
  useRouter,
} from '@tanstack/react-router'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import { createServerFn } from '@tanstack/react-start'

import type { NavData } from '@/lib/nav-builders'
import type { RouterContext } from '@/router'

import { Navbar } from '@/components/layout/navbar'
import { NotFound } from '@/components/layout/not-found'
import { RootErrorComponent } from '@/components/layout/root-error'
import { SiteFooter } from '@/components/layout/site-footer'
import { useWebMcp } from '@/features/webmcp/use-webmcp'
import { useRouteFocus } from '@/hooks/use-route-focus'
import { type Locale, toLocale } from '@/i18n/locale'
import { LocaleProvider, useLocale, useMessages } from '@/i18n/locale-context'
import { layoutMessages } from '@/i18n/messages/layout'
import { pictureUrl } from '@/lib/images'

import appCss from '../styles.css?url'

const fetchNavData = createServerFn({ method: 'GET' })
  .validator((data: { locale: Locale } | undefined) => ({
    locale: toLocale(data?.locale),
  }))
  .handler(async ({ data }): Promise<NavData> => {
    const { getAllBeaches, getAllMunicipalities } =
      await import('@/lib/db-data/beach-queries')
    const {
      buildCharacteristicCounts,
      buildMunicipalityNav,
      sortMunicipalitiesAlphabetically,
    } = await import('@/lib/nav-builders')
    const [beaches, municipalities] = await Promise.all([
      getAllBeaches(),
      getAllMunicipalities(),
    ])

    return {
      municipalities: sortMunicipalitiesAlphabetically(
        buildMunicipalityNav(beaches, municipalities),
      ),
      characteristics: buildCharacteristicCounts(beaches, data.locale),
    }
  })

// Cookieless page-view and Web Vitals beacon; only production builds carry the token
const CF_BEACON_TOKEN = import.meta.env.VITE_CF_BEACON_TOKEN

export const Route = createRootRouteWithContext<RouterContext>()({
  loader: ({ context }) =>
    fetchNavData({ data: { locale: context.i18n.locale } }),
  errorComponent: RootErrorDocument,
  notFoundComponent: NotFound,
  head: ({ match }) => {
    const messages = layoutMessages[match.context.i18n.locale]
    return {
      meta: [
        {
          charSet: 'utf-8',
        },
        {
          name: 'viewport',
          content: 'width=device-width, initial-scale=1',
        },
        {
          title: messages.defaultTitle,
        },
        {
          name: 'description',
          content: messages.defaultDescription,
        },
        {
          name: 'robots',
          content: 'noai, noimageai',
        },
        {
          // WebMCP origin trial (Chrome); expires 2027-03-30, renew and redeploy
          httpEquiv: 'origin-trial',
          content:
            'Ah+uXt19cVme+dvxlf9fDIlXuojvi2TUt7pCxopNgBJr3+0jhIuiGCcoqpsvzCclmr7W1ObnGAXj+m0J0xM0WQ8AAABUeyJvcmlnaW4iOiJodHRwczovL3d3dy5wbGF5YXNtdXJjaWEuY29tOjQ0MyIsImZlYXR1cmUiOiJXZWJNQ1AiLCJleHBpcnkiOjE4MDYzNjQ4MDB9',
        },
        { property: 'og:site_name', content: 'Playas de Murcia' },
        { property: 'og:type', content: 'website' },
        { property: 'og:image', content: pictureUrl('hero.png') },
        { name: 'twitter:card', content: 'summary_large_image' },
      ],
      links: [
        {
          rel: 'preconnect',
          href: 'https://fonts.googleapis.com',
        },
        {
          rel: 'preconnect',
          href: 'https://fonts.gstatic.com',
          crossOrigin: 'anonymous',
        },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=Inter:wght@400;500;600;700;800&display=swap',
        },
        {
          rel: 'stylesheet',
          href: appCss,
        },
      ],
    }
  },

  component: RootComponent,
})

function RootComponent() {
  const { locale } = Route.useRouteContext().i18n
  return (
    <LocaleProvider locale={locale}>
      <RootDocument />
    </LocaleProvider>
  )
}

/**
 * The error screen replaces the whole root, so it brings its own document. The
 * stylesheet is linked by hand, so it does not depend on the route that failed.
 */
function RootErrorDocument(props: ErrorComponentProps) {
  const { locale } = useRouter().options.context.i18n
  const { rootError } = layoutMessages[locale]
  return (
    <html lang={locale}>
      <head>
        <meta charSet="utf-8" />
        <meta content="width=device-width, initial-scale=1" name="viewport" />
        <title>{rootError.title}</title>
        <link href={appCss} rel="stylesheet" />
      </head>
      <body className="bg-sand-50">
        <RootErrorComponent {...props} />
        <Scripts />
      </body>
    </html>
  )
}

function RootDocument() {
  const navData = Route.useLoaderData()
  const locale = useLocale()
  const messages = useMessages(layoutMessages)
  useWebMcp()
  useRouteFocus()

  return (
    <html lang={locale}>
      <head>
        <HeadContent />
      </head>
      <body className="bg-sand-50">
        <a
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:bg-ocean-600 focus:px-4 focus:py-2 focus:text-white focus:outline-none"
          href="#main-content"
        >
          {messages.skipToContent}
        </a>
        <Navbar navData={navData} />
        <div id="main-content" tabIndex={-1}>
          <Outlet />
        </div>
        <SiteFooter
          characteristics={navData.characteristics}
          municipalities={navData.municipalities}
        />
        {import.meta.env.DEV && (
          <TanStackDevtools
            config={{
              position: 'bottom-left',
            }}
            plugins={[
              {
                name: 'Tanstack Router',
                render: <TanStackRouterDevtoolsPanel />,
              },
            ]}
          />
        )}
        <Scripts />
        {CF_BEACON_TOKEN && (
          <script
            data-cf-beacon={JSON.stringify({ token: CF_BEACON_TOKEN })}
            src="https://static.cloudflareinsights.com/beacon.min.js"
            type="module"
          />
        )}
      </body>
    </html>
  )
}
