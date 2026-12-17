import type { Messages } from '@/i18n/locale'

type AskMessages = {
  /** Typed into the placeholder one after another; each must read as filters */
  examples: readonly string[]
  label: string
  submit: string
  searching: string
  reading: string
  error: string
  note: {
    /** The visitor's question is quoted between prefix and suffix */
    readPrefix: string
    readSuffix: string
    unreadPrefix: string
    unreadSuffix: string
    dismiss: string
  }
}

export const askMessages: Messages<AskMessages> = {
  es: {
    examples: [
      'Cala tranquila con perro',
      'Familiar con chiringuito en el Mar Menor',
      'Arena fina y acceso fácil en Águilas',
      'Salvaje y aislada cerca de Cartagena',
    ],
    label: 'Describe la playa que buscas',
    submit: 'Buscar',
    searching: 'Buscando',
    reading: 'Leyendo tu búsqueda…',
    error:
      'No hemos podido leer tu búsqueda. Inténtalo de nuevo o usa los filtros de Todas las playas.',
    note: {
      readPrefix: 'Has buscado ',
      readSuffix:
        '. Lo hemos convertido en estos filtros; quita los que no encajen. ',
      unreadPrefix: 'No hemos sabido convertir ',
      unreadSuffix: ' en filtros. Elige los tuyos en el panel. ',
      dismiss: 'Ocultar aviso',
    },
  },
  en: {
    examples: [
      'Quiet cove with a dog',
      'Family beach with a beach bar on the Mar Menor',
      'Fine sand and easy access in Águilas',
      'Wild and remote near Cartagena',
    ],
    label: 'Describe the beach you are looking for',
    submit: 'Search',
    searching: 'Searching',
    reading: 'Reading your search…',
    error:
      'We could not read your search. Try again or use the filters in All beaches.',
    note: {
      readPrefix: 'You searched for ',
      readSuffix:
        '. We turned it into these filters; remove any that do not fit. ',
      unreadPrefix: 'We could not turn ',
      unreadSuffix: ' into filters. Choose your own in the panel. ',
      dismiss: 'Hide note',
    },
  },
}
