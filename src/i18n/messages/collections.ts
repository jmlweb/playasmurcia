import type { Messages } from '@/i18n/locale'

type CollectionMessages = {
  /** Breadcrumb root */
  home: string
  index: {
    documentTitle: string
    metaDescription: string
    heroAlt: string
    breadcrumb: string
    eyebrow: string
    title: string
    lead: string
    bySea: string
    themed: string
  }
  detail: {
    notFoundTitle: string
    documentTitle: (title: string) => string
    noResultsTitle: string
    noResultsDescription: string
    back: string
  }
  marMenorReport: {
    heading: string
    /** Ends with a space: the report date follows */
    latestReport: (publisher: string) => string
    /** Follows the report date */
    periodCovered: (period: string) => string
    readReport: string
    /** Ends with a space: the link to every report follows */
    disclaimer: string
    allReports: string
    /** Ends with a space: the date of the last check follows */
    checkedOn: string
  }
  seaTemperature: {
    heading: string
    intro: (from: number, to: number) => string
    /** Ends with a space: the source link follows */
    note: string
  }
}

export const collectionMessages: Messages<CollectionMessages> = {
  es: {
    home: 'Inicio',
    index: {
      documentTitle: 'Colecciones de Playas - Playas de Murcia',
      metaDescription:
        'Explora nuestras colecciones temáticas de playas: familiares, nudistas, con chiringuito, bandera azul y más.',
      heroAlt: 'Playas de la Región de Murcia',
      breadcrumb: 'Colecciones',
      eyebrow: 'Costa Cálida',
      title: 'Colecciones de playas',
      lead: 'Las playas agrupadas por mar y por tema.',
      bySea: 'Playas por mar',
      themed: 'Colecciones temáticas',
    },
    detail: {
      notFoundTitle: 'Colección no encontrada',
      documentTitle: (title) => `${title} - Playas de Murcia`,
      noResultsTitle: 'Sin resultados',
      noResultsDescription: 'No se encontraron playas en esta colección.',
      back: '← Volver a colecciones',
    },
    marMenorReport: {
      heading: 'Estado del Mar Menor',
      latestReport: (publisher) =>
        `Último informe científico del ${publisher}, `,
      periodCovered: (period) => `. Periodo analizado: ${period}.`,
      readReport: 'Leer el informe (PDF)',
      disclaimer:
        'Resumen propio de las conclusiones del informe; no es un dato en tiempo real. Los informes salen sin fecha fija: ',
      allReports: 'todos los informes del IEO-CSIC',
      checkedOn: '. Comprobado el ',
    },
    seaTemperature: {
      heading: 'Temperatura del mar por meses',
      intro: (from, to) =>
        `Media de ${from} a ${to} en la superficie del Mediterráneo frente a la costa de la Región de Murcia, medida por satélite.`,
      note: 'No es la temperatura de hoy ni incluye el Mar Menor. Junto a la orilla y en calas resguardadas el agua puede estar más caliente en verano. Elaboración propia con datos de ',
    },
  },
  en: {
    home: 'Home',
    index: {
      documentTitle: 'Beach collections - Playas de Murcia',
      metaDescription:
        'Browse our themed collections of beaches in the Region of Murcia, Spain: family beaches, nudist beaches, beaches with a beach bar, Blue Flag beaches and more.',
      heroAlt: 'Beaches of the Region of Murcia',
      breadcrumb: 'Collections',
      eyebrow: 'Costa Cálida',
      title: 'Beach collections',
      lead: 'The beaches grouped by sea and by theme.',
      bySea: 'Beaches by sea',
      themed: 'Themed collections',
    },
    detail: {
      notFoundTitle: 'Collection not found',
      documentTitle: (title) => `${title} - Playas de Murcia`,
      noResultsTitle: 'No results',
      noResultsDescription: 'No beaches were found in this collection.',
      back: '← Back to collections',
    },
    marMenorReport: {
      heading: 'State of the Mar Menor',
      latestReport: (publisher) =>
        `Latest scientific report from ${publisher}, `,
      periodCovered: (period) => `. Period covered: ${period}.`,
      readReport: 'Read the report (PDF, in Spanish)',
      disclaimer:
        'Our own summary of the conclusions of the report; it is not real-time data. Reports come out with no fixed date: ',
      allReports: 'all IEO-CSIC reports',
      checkedOn: '. Checked on ',
    },
    seaTemperature: {
      heading: 'Sea temperature by month',
      intro: (from, to) =>
        `Average from ${from} to ${to} at the surface of the Mediterranean off the coast of the Region of Murcia, measured by satellite.`,
      note: 'This is not the temperature today and it does not include the Mar Menor. Close to the shore and in sheltered coves the water can be warmer in summer. Our own calculation with data from ',
    },
  },
}
