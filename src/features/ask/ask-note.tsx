type AskNoteProps = {
  question: string
  /** False when the question produced no filter at all */
  hasFilters: boolean
  onDismiss: () => void
}

/** Tells the visitor how their free-text question was read, above the filter chips. */
export function AskNote({ question, hasFilters, onDismiss }: AskNoteProps) {
  return (
    <p className="mb-3 text-sm text-gray-600">
      {hasFilters ? 'Has buscado ' : 'No hemos sabido convertir '}
      <q className="font-medium text-gray-900 [quotes:'«'_'»']">{question}</q>
      {hasFilters
        ? '. Lo hemos convertido en estos filtros; quita los que no encajen. '
        : ' en filtros. Elige los tuyos en el panel. '}
      <button
        className="rounded text-gray-600 underline underline-offset-2 hover:text-gray-900 focus-visible:ring-2 focus-visible:ring-ocean-500 focus-visible:ring-offset-1 focus-visible:outline-none pointer-coarse:min-h-11"
        type="button"
        onClick={onDismiss}
      >
        Ocultar aviso
      </button>
    </p>
  )
}
