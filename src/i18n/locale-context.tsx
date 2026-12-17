import { createContext, type ReactNode, use } from 'react'

import { DEFAULT_LOCALE, type Locale, type Messages } from './locale'

// Spanish by default, so components rendered without the provider (tests,
// error boundaries above the root) keep the original copy
const LocaleContext = createContext<Locale>(DEFAULT_LOCALE)

export function LocaleProvider({
  locale,
  children,
}: {
  locale: Locale
  children: ReactNode
}) {
  return <LocaleContext value={locale}>{children}</LocaleContext>
}

export const useLocale = (): Locale => use(LocaleContext)

export const useMessages = <T,>(messages: Messages<T>): T =>
  messages[useLocale()]
