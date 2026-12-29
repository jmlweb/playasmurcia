import type { Messages } from '@/i18n/locale'
import type { GoodFor } from '@/lib/stay-bases'
import type { Season } from '@/lib/when-to-go'

/** Collections whose rule gives a count on each stay base, by Spanish slug */
export type CountedCollectionSlug =
  | 'playas-familiares'
  | 'calas-escondidas'
  | 'playas-tranquilas'
  | 'accesibles'
  | 'bandera-azul'
  | 'playas-para-perros'

type PlanningMessages = {
  /** First breadcrumb item of the guide pages */
  home: string
  seeAllBeaches: string
  sources: string
  /** Joins the last two items of a list: "A y B" */
  and: string
  goodFor: Record<GoodFor, string>
  collectionCounts: Record<CountedCollectionSlug, string>
  /** Labels shared by the month table, the year chart and the season blocks */
  metrics: {
    seaWater: string
    lifeguardedBeaches: string
    rainDaysAt: (station: string) => string
    sunHoursPerDay: string
  }
  whenToGo: {
    documentTitle: string
    description: string
    heroAlt: string
    heading: string
    heroLead: string
    yearTitle: string
    yearLead: (from: number, to: number) => string
    fullTable: string
    tableNote: (lifeguardSource: string, easterBeaches: number) => string
    seasonsTitle: string
    /** Hand-written readings of the table; the figures beside them are computed */
    verdicts: Record<Season['id'], string>
    marMenorTitle: string
    /** The sentence that ends in the link to the lagoon report */
    marMenorLead: string
    marMenorLink: string
    nextTitle: string
    sourceAir: string
    sourceAirDetail: (
      from: number,
      to: number,
      stations: string,
      attribution: string,
    ) => string
    sourceWater: string
    sourceLifeguards: string
  }
  monthTable: {
    regionLabel: string
    month: string
    maxMinAt: (station: string) => string
    sunHoursAt: (station: string | undefined) => string
  }
  yearChart: {
    maxAt: (station: string) => string
  }
  seasonSummary: {
    highs: string
    lows: string
    water: string
    none: string
    upTo: (count: number) => string
    rainDaysPerMonth: string
    moreFigures: string
    range: (from: string, to: string) => string
  }
  whereToStay: {
    documentTitle: string
    description: string
    heroAlt: string
    heading: string
    heroLead: (count: number) => string
    needTitle: string
    nextTitle: string
    /** Each one is followed by the linked source */
    lifeguardSource: string
    bedsSource: string
    sourcesTail: string
    /** Zones cross municipal borders, so their counts differ from the town pages */
    figuresNote: string
  }
  needFilter: {
    matching: (count: number, total: number) => string
    hint: string
  }
  baseCard: {
    beaches: string
    withLifeguard: string
    mediterranean: string
    marMenor: string
    seaSplit: (mediterranean: number, marMenor: number) => string
    beachesOf: (municipality: string) => string
    moreData: string
    sea: (seas: string) => string
    train: (station: string, distance: string) => string
    beds: string
    bedsIn: (beds: string, municipality: string) => string
    startWith: string
  }
}

export const planningMessages: Messages<PlanningMessages> = {
  es: {
    home: 'Inicio',
    seeAllBeaches: 'Ver todas las playas',
    sources: 'Fuentes',
    and: 'y',
    goodFor: {
      ninos: 'Con niños pequeños',
      calas: 'Calas y snorkel',
      'sin-coche': 'Sin coche',
      tranquilidad: 'Tranquilidad',
      ambiente: 'Playa con ambiente',
    },
    collectionCounts: {
      'playas-familiares': 'Familiares',
      'calas-escondidas': 'Calas escondidas',
      'playas-tranquilas': 'Tranquilas',
      accesibles: 'Accesibles',
      'bandera-azul': 'Bandera Azul',
      'playas-para-perros': 'Para perros',
    },
    metrics: {
      seaWater: 'Agua del Mediterráneo',
      lifeguardedBeaches: 'Playas con socorrista',
      rainDaysAt: (station) => `Días de lluvia en ${station}`,
      sunHoursPerDay: 'Horas de sol al día',
    },
    whenToGo: {
      documentTitle:
        'Cuándo ir a las playas de Murcia, mes a mes - Playas de Murcia',
      description:
        'Cuándo ir a las playas de la Región de Murcia: temperatura del aire y del mar, días de lluvia, horas de sol y playas con socorrista, mes a mes.',
      heroAlt: 'Bañistas en Cala Flores, Cabo de Palos',
      heading: 'Cuándo ir a las playas de Murcia',
      heroLead:
        'Para bañarse, de junio a septiembre. Para pasear, primavera y otoño.',
      yearTitle: 'El año de un vistazo',
      yearLead: (from, to) =>
        `En tono oscuro, los meses de baño. Medias de ${String(from)} a ${String(to)}, no una previsión.`,
      fullTable: 'Ver la tabla completa',
      tableNote: (lifeguardSource, easterBeaches) =>
        `Temperatura del aire: media de las máximas y de las mínimas diarias. Días de lluvia: días con 1 mm o más. Playas con socorrista: las que tienen servicio al menos un día del mes según el ${lifeguardSource}; aparte, ${String(easterBeaches)} playas lo tienen en Semana Santa. Las fechas se publican cada verano y pueden cambiar.`,
      seasonsTitle: 'Por estaciones',
      verdicts: {
        primavera:
          'Para recorrer la costa: el agua sigue fría y casi no hay socorrismo.',
        verano:
          'La temporada de baño: agua templada, casi sin lluvia y más playas vigiladas.',
        otono:
          'Septiembre conserva agua de verano; en octubre el socorrismo casi desaparece y vuelven las lluvias.',
        invierno:
          'Para pasear, no para bañarse: agua en su mínimo y sin socorrismo.',
      },
      marMenorTitle: 'El Mar Menor va aparte',
      marMenorLead:
        'El satélite no mide la laguna y su estado cambia de un año a otro. Antes de reservar, lee el',
      marMenorLink: 'último informe científico sobre la laguna',
      nextTitle: 'Ahora, elige zona',
      sourceAir: 'Aire, lluvia y sol:',
      sourceAirDetail: (from, to, stations, attribution) =>
        `${String(from)}–${String(to)}, estaciones de ${stations}. ${attribution}.`,
      sourceWater: 'Agua: elaboración propia con datos de',
      sourceLifeguards: 'Socorrismo:',
    },
    monthTable: {
      regionLabel: 'Clima, mar y socorrismo por meses',
      month: 'Mes',
      maxMinAt: (station) => `Máx. / mín. en ${station}`,
      sunHoursAt: (station) =>
        `Horas de sol al día${station ? ` en ${station}` : ''}`,
    },
    yearChart: {
      maxAt: (station) => `Máxima en ${station}`,
    },
    seasonSummary: {
      highs: 'Máximas',
      lows: 'Mínimas',
      water: 'Agua',
      none: 'Ninguna',
      upTo: (count) => `Hasta ${String(count)}`,
      rainDaysPerMonth: 'Días de lluvia al mes',
      moreFigures: 'Más cifras',
      range: (from, to) => `${from} a ${to}`,
    },
    whereToStay: {
      documentTitle: 'Dónde alojarse en la costa de Murcia - Playas de Murcia',
      description:
        'Dónde alojarse en la costa de la Región de Murcia: las zonas comparadas por sus playas, de San Pedro del Pinatar a Águilas, para elegir base antes de reservar.',
      heroAlt: 'Paseo de la playa de La Ermita, Puerto de Mazarrón',
      heading: 'Dónde alojarse en la costa de Murcia',
      heroLead: (count) =>
        `${String(count)} zonas comparadas por sus playas, de norte a sur. No recomendamos hoteles.`,
      needTitle: '¿Qué buscas?',
      nextTitle: 'Ahora, elige fechas',
      lifeguardSource: 'Playas con socorrista según el',
      bedsSource: 'Plazas en viviendas turísticas:',
      figuresNote: 'Las cifras cuentan las playas de cada zona en esta guía.',
      sourcesTail:
        '; la cifra es de todo el municipio, no de la zona. Las descripciones son propias.',
    },
    needFilter: {
      matching: (count, total) => `${String(count)} de ${String(total)} zonas:`,
      hint: 'El número indica cuántas zonas encajan. Elige una opción para ver solo esas.',
    },
    baseCard: {
      beaches: 'Playas',
      withLifeguard: 'Con socorrista',
      mediterranean: 'Mediterráneo',
      marMenor: 'Mar Menor',
      seaSplit: (mediterranean, marMenor) =>
        `${String(mediterranean)} en el Mediterráneo y ${String(marMenor)} en el Mar Menor`,
      beachesOf: (municipality) => `Playas de ${municipality}`,
      moreData: 'Más datos',
      sea: (seas) => `Mar: ${seas}.`,
      train: (station, distance) =>
        `Tren: estación de Cercanías ${station}, a ${distance} de la playa más cercana.`,
      beds: 'Plazas en viviendas turísticas:',
      bedsIn: (beds, municipality) =>
        `${beds} en todo el municipio de ${municipality}`,
      startWith: 'Para empezar:',
    },
  },
  en: {
    home: 'Home',
    seeAllBeaches: 'See all beaches',
    sources: 'Sources',
    and: 'and',
    goodFor: {
      ninos: 'With small children',
      calas: 'Coves and snorkelling',
      'sin-coche': 'Without a car',
      tranquilidad: 'Peace and quiet',
      ambiente: 'Lively beach',
    },
    collectionCounts: {
      'playas-familiares': 'Family',
      'calas-escondidas': 'Hidden coves',
      'playas-tranquilas': 'Quiet',
      accesibles: 'Accessible',
      'bandera-azul': 'Blue Flag',
      'playas-para-perros': 'For dogs',
    },
    metrics: {
      seaWater: 'Mediterranean water',
      lifeguardedBeaches: 'Beaches with a lifeguard',
      rainDaysAt: (station) => `Rainy days at ${station}`,
      sunHoursPerDay: 'Hours of sunshine a day',
    },
    whenToGo: {
      documentTitle:
        'When to go to the beaches of Murcia, month by month - Playas de Murcia',
      description:
        'When to go to the beaches of the Region of Murcia: air and sea temperature, rainy days, hours of sunshine and beaches with a lifeguard, month by month.',
      heroAlt: 'Bathers at Cala Flores, Cabo de Palos',
      heading: 'When to go to the beaches of Murcia',
      heroLead:
        'For swimming, June to September. For walking, spring and autumn.',
      yearTitle: 'The year at a glance',
      yearLead: (from, to) =>
        `The bathing months are the darker bars. Averages from ${String(from)} to ${String(to)}, not a forecast.`,
      fullTable: 'See the full table',
      tableNote: (lifeguardSource, easterBeaches) =>
        `Air temperature: average of the daily highs and of the daily lows. Rainy days: days with 1 mm or more. Beaches with a lifeguard: those with service on at least one day of the month according to the ${lifeguardSource}; in addition, ${String(easterBeaches)} beaches have it at Easter. The dates are published every summer and may change.`,
      seasonsTitle: 'By season',
      verdicts: {
        primavera:
          'For touring the coast: the water is still cold and there is almost no lifeguard service.',
        verano:
          'The bathing season: warm water, almost no rain and more lifeguarded beaches.',
        otono:
          'September keeps its summer water; in October the lifeguard service almost disappears and the rain returns.',
        invierno:
          'For walking, not for swimming: the water is at its coldest and there is no lifeguard service.',
      },
      marMenorTitle: 'The Mar Menor is a separate case',
      marMenorLead:
        'The satellite does not measure the lagoon, and its condition changes from one year to the next. Before you book, read the',
      marMenorLink: 'latest scientific report on the lagoon',
      nextTitle: 'Now choose an area',
      sourceAir: 'Air, rain and sun:',
      sourceAirDetail: (from, to, stations, attribution) =>
        `${String(from)}–${String(to)}, ${stations} stations. ${attribution}.`,
      sourceWater: 'Water: our own calculation from data by',
      sourceLifeguards: 'Lifeguards:',
    },
    monthTable: {
      regionLabel: 'Climate, sea and lifeguards by month',
      month: 'Month',
      maxMinAt: (station) => `Max / min at ${station}`,
      sunHoursAt: (station) =>
        `Hours of sunshine a day${station ? ` at ${station}` : ''}`,
    },
    yearChart: {
      maxAt: (station) => `Maximum at ${station}`,
    },
    seasonSummary: {
      highs: 'Highs',
      lows: 'Lows',
      water: 'Water',
      none: 'None',
      upTo: (count) => `Up to ${String(count)}`,
      rainDaysPerMonth: 'Rainy days a month',
      moreFigures: 'More figures',
      range: (from, to) => `${from} to ${to}`,
    },
    whereToStay: {
      documentTitle: 'Where to stay on the coast of Murcia - Playas de Murcia',
      description:
        'Where to stay on the coast of the Region of Murcia: the areas compared by their beaches, from San Pedro del Pinatar to Águilas, so you can choose a base before you book.',
      heroAlt: 'Promenade at Playa de La Ermita, Puerto de Mazarrón',
      heading: 'Where to stay on the coast of Murcia',
      heroLead: (count) =>
        `${String(count)} areas compared by their beaches, from north to south. We do not recommend hotels.`,
      needTitle: 'What are you looking for?',
      nextTitle: 'Now choose your dates',
      lifeguardSource: 'Beaches with a lifeguard according to the',
      bedsSource: 'Beds in tourist housing:',
      figuresNote: 'The figures count the beaches of each area in this guide.',
      sourcesTail:
        '; the figure covers the whole municipality, not the area. The descriptions are our own.',
    },
    needFilter: {
      matching: (count, total) => `${String(count)} of ${String(total)} areas:`,
      hint: 'The number shows how many areas fit. Choose one to see only those.',
    },
    baseCard: {
      beaches: 'Beaches',
      withLifeguard: 'With a lifeguard',
      mediterranean: 'Mediterranean',
      marMenor: 'Mar Menor',
      seaSplit: (mediterranean, marMenor) =>
        `${String(mediterranean)} on the Mediterranean and ${String(marMenor)} on the Mar Menor`,
      beachesOf: (municipality) => `Beaches in ${municipality}`,
      moreData: 'More details',
      sea: (seas) => `Sea: ${seas}.`,
      train: (station, distance) =>
        `Train: ${station} Cercanías station, ${distance} from the nearest beach.`,
      beds: 'Beds in tourist housing:',
      bedsIn: (beds, municipality) =>
        `${beds} across the whole municipality of ${municipality}`,
      startWith: 'To start with:',
    },
  },
}
