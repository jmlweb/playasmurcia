import type { Messages } from '@/i18n/locale'

import { useLocale } from '@/i18n/locale-context'
import { askMessages } from '@/i18n/messages/ask'

// Written out in full per locale: Tailwind only sees classes that appear as text
const QuoteClass: Messages<string> = {
  es: "font-medium text-gray-900 [quotes:'«'_'»']",
  en: "font-medium text-gray-900 [quotes:'“'_'”']",
}

type AskNoteProps = {
  question: string
  /** False when the question produced no filter at all */
  hasFilters: boolean
  onDismiss: () => void
}

/** Tells the visitor how their free-text question was read, above the filter chips. */
export function AskNote({ question, hasFilters, onDismiss }: AskNoteProps) {
  const locale = useLocale()
  const { note } = askMessages[locale]

  return (
    <p className="mb-3 text-sm text-gray-600">
      {hasFilters ? note.readPrefix : note.unreadPrefix}
      <q className={QuoteClass[locale]}>{question}</q>
      {hasFilters ? note.readSuffix : note.unreadSuffix}
      <button
        className="rounded text-gray-600 underline underline-offset-2 hover:text-gray-900 focus-visible:ring-2 focus-visible:ring-ocean-500 focus-visible:ring-offset-1 focus-visible:outline-none pointer-coarse:min-h-11"
        type="button"
        onClick={onDismiss}
      >
        {note.dismiss}
      </button>
    </p>
  )
}
