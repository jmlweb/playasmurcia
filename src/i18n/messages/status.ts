import type { Messages } from '@/i18n/locale'

type StatusMessages = {
  /** The 112 service keeps its Spanish name in every language */
  sourceName: string
  source: string
  updated: (date: string, time: string) => string
  widget: {
    heading: string
    regionLabel: string
    loading: string
    notPublished: string
    /** Text before and after the link to the 112 site */
    errorBeforeLink: string
    errorAfterLink: string
  }
  alert: {
    redFlag: string
    closed: string
    /** One paragraph: sea state, then when and who published it */
    details: (seaState: string, date: string, time: string) => string
    seeNearbyBeaches: string
  }
  safety: {
    noLifeguard: string
    directions: string
    directionsLabel: (beachName: string) => string
  }
}

export const statusMessages: Messages<StatusMessages> = {
  es: {
    sourceName: '112 Región de Murcia',
    source: 'Fuente: 112 Región de Murcia',
    updated: (date, time) => `Actualizado: ${date} a las ${time}`,
    widget: {
      heading: 'Estado de la playa',
      regionLabel: 'Estado de bandera de playa',
      loading: 'Cargando estado de la playa',
      notPublished: 'El 112 no publica bandera para esta playa.',
      errorBeforeLink: 'No hemos podido consultar la bandera. Compruébala en ',
      errorAfterLink: '.',
    },
    alert: {
      redFlag: 'Bandera roja: baño prohibido',
      closed: 'Playa cerrada',
      details: (seaState, date, time) =>
        `${seaState}. Actualizado: ${date} a las ${time}. Fuente: 112 Región de Murcia.`,
      seeNearbyBeaches: 'Ver playas cercanas',
    },
    safety: {
      noLifeguard:
        'Sin socorrista en esta playa. Extrema la precaución al bañarte, sobre todo con niños.',
      directions: 'Cómo llegar',
      directionsLabel: (beachName) =>
        `Cómo llegar a ${beachName} (se abre en Google Maps en una pestaña nueva)`,
    },
  },
  en: {
    sourceName: '112 Región de Murcia',
    source: 'Source: 112 Región de Murcia',
    updated: (date, time) => `Updated: ${date} at ${time}`,
    widget: {
      heading: 'Beach status',
      regionLabel: 'Beach flag status',
      loading: 'Loading beach status',
      notPublished: '112 does not publish a flag for this beach.',
      errorBeforeLink: 'We could not check the flag. Check it at ',
      errorAfterLink: '.',
    },
    alert: {
      redFlag: 'Red flag: no swimming',
      closed: 'Beach closed',
      details: (seaState, date, time) =>
        `${seaState}. Updated: ${date} at ${time}. Source: 112 Región de Murcia.`,
      seeNearbyBeaches: 'See nearby beaches',
    },
    safety: {
      noLifeguard:
        'No lifeguard on this beach. Take extra care when swimming, especially with children.',
      directions: 'Get directions',
      directionsLabel: (beachName) =>
        `Get directions to ${beachName} (opens in Google Maps in a new tab)`,
    },
  },
}
