import type { Messages } from '@/i18n/locale'

type HomeGuide = { title: string; description: string }

type HomeMessages = {
  head: {
    title: string
    description: (beachCount: number) => string
  }
  hero: {
    imageAlt: string
    eyebrow: string
    title: string
    /** Follows the beach count, which is printed in bold */
    leadAfterCount: string
    seeCollections: string
  }
  municipalities: {
    eyebrow: string
    title: string
  }
  chart: {
    caption: (beachCount: number) => string
    /** Appended to the caption once today's flags colour the dots */
    flagsNote: string
  }
  featured: {
    eyebrow: string
    title: string
    mustSee: string
  }
  planning: {
    eyebrow: string
    title: string
    whenToGo: HomeGuide
    whereToStay: HomeGuide
    gr92: HomeGuide
  }
}

export const homeMessages: Messages<HomeMessages> = {
  es: {
    head: {
      title: 'Playas de Murcia - Guía de la Costa Cálida',
      description: (beachCount) =>
        `Guía de las ${beachCount} playas y calas de la Región de Murcia, en la Costa Cálida, entre el Mediterráneo y el Mar Menor.`,
    },
    hero: {
      imageAlt: 'Vista aérea de la costa de Murcia',
      eyebrow: 'Costa Cálida · Región de Murcia',
      title: 'Playas de la Región de Murcia',
      leadAfterCount: ' playas entre el Mediterráneo y el Mar Menor.',
      seeCollections: 'Ver colecciones',
    },
    municipalities: {
      eyebrow: 'Explora por zona',
      title: 'Municipios costeros',
    },
    chart: {
      caption: (beachCount) =>
        `Carta de la costa de la Región de Murcia con la posición de sus ${beachCount} playas y los municipios a los que pertenecen.`,
      flagsNote:
        ' Cada playa lleva el color de su bandera de hoy; el recuento por mar está en «Hoy en la costa».',
    },
    featured: {
      eyebrow: 'Selección destacada',
      title: 'Por dónde empezar',
      mustSee: 'Imprescindible',
    },
    planning: {
      eyebrow: 'Antes de venir',
      title: 'Planifica tu viaje',
      whenToGo: {
        title: 'Cuándo ir',
        description:
          'Temperatura del aire y del mar, lluvia, sol y socorrismo, mes a mes.',
      },
      whereToStay: {
        title: 'Dónde alojarse',
        description:
          'Las zonas de la costa comparadas por sus playas, de San Pedro del Pinatar a Águilas.',
      },
      gr92: {
        title: 'Sendero GR-92',
        description:
          'La costa entera a pie, etapa a etapa, con las playas del camino.',
      },
    },
  },
  en: {
    head: {
      title: 'Playas de Murcia - Beach guide to the Costa Cálida',
      description: (beachCount) =>
        `Guide to the ${beachCount} beaches and coves of the Region of Murcia, Spain, on the Costa Cálida, between the Mediterranean and the Mar Menor.`,
    },
    hero: {
      imageAlt: 'Aerial view of the Murcia coast',
      eyebrow: 'Costa Cálida · Region of Murcia',
      title: 'Beaches of the Region of Murcia',
      leadAfterCount: ' beaches between the Mediterranean and the Mar Menor.',
      seeCollections: 'See collections',
    },
    municipalities: {
      eyebrow: 'Explore by area',
      title: 'Coastal municipalities',
    },
    chart: {
      caption: (beachCount) =>
        `Chart of the coast of the Region of Murcia with the position of its ${beachCount} beaches and the municipalities they belong to.`,
      flagsNote:
        ' Each beach takes the colour of its flag today; the count by sea is in “Today on the coast”.',
    },
    featured: {
      eyebrow: 'Our selection',
      title: 'Where to start',
      mustSee: 'Must-see',
    },
    planning: {
      eyebrow: 'Before you come',
      title: 'Plan your trip',
      whenToGo: {
        title: 'When to go',
        description:
          'Air and sea temperature, rain, sunshine and lifeguard cover, month by month.',
      },
      whereToStay: {
        title: 'Where to stay',
        description:
          'The areas of the coast compared by their beaches, from San Pedro del Pinatar to Águilas.',
      },
      gr92: {
        title: 'GR-92 trail',
        description:
          'The whole coast on foot, stage by stage, with the beaches along the way.',
      },
    },
  },
}
