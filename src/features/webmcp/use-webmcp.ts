import { useNavigate } from '@tanstack/react-router'
import { useEffect } from 'react'

import { fetchCoastToday } from '@/features/home/use-coast-today'
import { useLocale } from '@/i18n/locale-context'
import { getModelContext, registerWebMcpTools } from '@/lib/webmcp'

import { createBeachTools } from './beach-tools'
import { getBeachFn, getBeachWeatherFn, searchBeachesFn } from './webmcp-server'

/**
 * Registers the site's WebMCP tools after hydration when the browser exposes
 * `document.modelContext`. Does nothing anywhere else.
 */
export function useWebMcp(): void {
  const navigate = useNavigate()
  const locale = useLocale()

  useEffect(() => {
    const context = getModelContext()
    if (!context) return

    return registerWebMcpTools(
      context,
      createBeachTools({
        // Server functions cannot see the page URL, so the locale rides along;
        // it goes last so agent input cannot override it
        searchBeaches: (input) =>
          searchBeachesFn({ data: { ...input, locale } }),
        getBeach: (input) => getBeachFn({ data: { ...input, locale } }),
        getBeachWeather: (input) => getBeachWeatherFn({ data: input }),
        // Agents get the per-sea summary; the per-beach map only colours the chart
        getCoastToday: async () => {
          const { beachFlags: _beachFlags, ...summary } =
            await fetchCoastToday()
          return summary
        },
        navigate: (target) => {
          void navigate(target)
        },
      }),
    )
  }, [navigate, locale])
}
