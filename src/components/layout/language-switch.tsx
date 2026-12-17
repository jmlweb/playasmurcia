import { useRouterState } from '@tanstack/react-router'

import { otherLocale } from '@/i18n/locale'
import { useLocale } from '@/i18n/locale-context'
import { layoutMessages } from '@/i18n/messages/layout'
import { localizeHref } from '@/i18n/paths'

/**
 * Link to the same page in the other language. A plain anchor, not a router
 * Link: the router's locale is fixed for its lifetime (src/router.tsx), so
 * changing language is a full page load.
 */
export function LanguageSwitch({
  className,
  variant = 'short',
  onNavigate,
}: {
  className: string
  variant?: 'short' | 'full'
  onNavigate?: () => void
}) {
  const target = otherLocale(useLocale())
  // The router location is the internal (Spanish) path in both languages
  const internalHref = useRouterState({
    select: (state) => `${state.location.pathname}${state.location.searchStr}`,
  })
  const { label, short } = layoutMessages[target].languageSwitch

  return (
    <a
      aria-label={variant === 'short' ? label : undefined}
      className={className}
      href={localizeHref(internalHref, target)}
      hrefLang={target}
      lang={target}
      onClick={onNavigate}
    >
      {variant === 'short' ? short : label}
    </a>
  )
}
