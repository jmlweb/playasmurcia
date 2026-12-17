import { createRouter } from '@tanstack/react-router'

import { DEFAULT_LOCALE, type Locale } from './i18n/locale'
import { delocalizePath, localizePath } from './i18n/paths'
// Import the generated route tree
import { routeTree } from './routeTree.gen'

/** Reference shared through the router context, so it survives context merging. */
export type LocaleHolder = { locale: Locale }

export type RouterContext = { i18n: LocaleHolder }

const withPathname = (url: URL, pathname: string): URL => {
  const next = new URL(url)
  next.pathname = pathname
  return next
}

// Create a new router instance
export const getRouter = () => {
  // One router per SSR request and one per page load in the browser, and the
  // language switch is a full page load: the first URL the router reads fixes
  // the locale for the router's whole life
  const i18n: LocaleHolder = { locale: DEFAULT_LOCALE }
  let isLocaleResolved = false

  const router = createRouter({
    routeTree,
    context: { i18n },
    scrollRestoration: true,
    defaultPreloadStaleTime: 0,
    // Routes are declared with Spanish paths only; `/en/beaches/x` is read as
    // `/playas/x` and written back in the active locale (src/i18n/paths.ts)
    rewrite: {
      input: ({ url }) => {
        const { locale, path } = delocalizePath(url.pathname)
        if (!isLocaleResolved) {
          i18n.locale = locale
          isLocaleResolved = true
        }
        return withPathname(url, path)
      },
      output: ({ url }) =>
        withPathname(url, localizePath(url.pathname, i18n.locale)),
    },
  })

  return router
}
