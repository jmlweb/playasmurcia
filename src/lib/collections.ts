import type { Beach } from '@/types/beach'

// ---------------------------------------------------------------------------
// Named constants for 0-based indices (insertion-order in data/*.json).
// These MUST stay in sync with the DB seed data. If a migration reorders
// rows, update these constants accordingly.
// ---------------------------------------------------------------------------

// Tags (data/tags.json)
const TAG_CALAS = 1
const TAG_FAMILIAR = 2
const TAG_AGUAS_TRANQUILAS = 3
const TAG_ACCESIBLE = 6
const TAG_SNORKEL = 8
const TAG_SALVAJE = 9
const TAG_AISLADA = 10
const TAG_ROCOSA = 11
const TAG_ACANTILADOS = 12
const TAG_FOTOGENICA = 15
const TAG_PUESTA_SOL = 16

// Services (data/services.json)
const SERVICE_CHIRINGUITO = 6
const SERVICE_WHEELCHAIR_RAMP = 8
const SERVICE_ASSISTED_BATHING = 9

// Activities (data/activities.json)
const ACTIVITY_SNORKELING = 1
const ACTIVITY_DIVING = 4
const ACTIVITY_SAILING = 6
const ACTIVITY_WINDSURF = 7
const ACTIVITY_KITESURF = 8

// Seas (data/seas.json)
export const SEA_MEDITERRANEO = 0
export const SEA_MAR_MENOR = 1

// ---------------------------------------------------------------------------

export type CollectionCopy = {
  slug: string
  title: string
  /** One line of at most 60 characters: cards clamp it to two lines */
  description: string
  metaDescription: string
}

export type Collection = {
  slug: string
  title: string
  /** One line of at most 60 characters: cards clamp it to two lines */
  description: string
  metaDescription: string
  /** English copy; its `slug` is the public one under `/en/collections/` */
  en: CollectionCopy
  /**
   * Beach code pinned by hand as the cover, for collections where the
   * automatic pick breaks the photo rule (daylight, water and sand visible)
   */
  coverBeachCode?: string
  filterFn: (beach: Beach) => boolean
}

export const seaCollections: Collection[] = [
  {
    slug: 'mar-mediterraneo',
    title: 'Mar Mediterráneo',
    description: 'Mar abierto: calas, acantilados y playas largas con oleaje.',
    metaDescription:
      'Playas del Mediterráneo en Murcia. Calas, acantilados y aguas cristalinas en la Costa Cálida.',
    en: {
      slug: 'mediterranean-sea',
      title: 'Mediterranean Sea',
      description: 'Open sea: coves, cliffs and long beaches with waves.',
      metaDescription:
        'Mediterranean beaches in Murcia. Coves, cliffs and clear water on the Costa Cálida.',
    },
    // Playa de Calblanque
    coverBeachCode: '590',
    filterFn: (b) => b.sea === SEA_MEDITERRANEO,
  },
  {
    slug: 'mar-menor',
    title: 'Mar Menor',
    description: 'Laguna salada de agua cálida, poco profunda y sin oleaje.',
    metaDescription:
      'Playas del Mar Menor en Murcia. Aguas cálidas y tranquilas, ideales para familias.',
    en: {
      slug: 'mar-menor',
      title: 'Mar Menor',
      description: 'A warm, shallow saltwater lagoon with no waves.',
      metaDescription:
        'Mar Menor beaches in Murcia. Warm, calm water that suits families.',
    },
    filterFn: (b) => b.sea === SEA_MAR_MENOR,
  },
]

export const collections: Collection[] = [
  {
    slug: 'calas-escondidas',
    title: 'Calas escondidas',
    description: 'Calas aisladas o salvajes, lejos de paseos y urbanizaciones.',
    metaDescription:
      'Calas escondidas y secretas en Murcia. Descubre rincones naturales aislados en la Costa Cálida.',
    en: {
      slug: 'hidden-coves',
      title: 'Hidden coves',
      description: 'Remote or wild coves, far from promenades and resorts.',
      metaDescription:
        'Hidden and secret coves in Murcia. Find remote natural spots on the Costa Cálida.',
    },
    filterFn: (b) => {
      const tags = b.tags ?? []
      return (
        tags.includes(TAG_CALAS) &&
        (tags.includes(TAG_AISLADA) || tags.includes(TAG_SALVAJE))
      )
    },
  },
  {
    slug: 'playas-familiares',
    title: 'Playas familiares',
    description: 'Aguas tranquilas, socorrista y baño seguro para niños.',
    metaDescription:
      'Mejores playas familiares en Murcia. Aguas tranquilas, arena fina y servicios para toda la familia.',
    en: {
      slug: 'family-beaches',
      title: 'Family beaches',
      description: 'Calm water, lifeguards and safe bathing for children.',
      metaDescription:
        'The best family beaches in Murcia. Calm water, fine sand and services for the whole family.',
    },
    filterFn: (b) => {
      const tags = b.tags ?? []
      return (
        (tags.includes(TAG_FAMILIAR) || tags.includes(TAG_AGUAS_TRANQUILAS)) &&
        b.lifeguard &&
        // childSafe is the safety signal and vetoes the family tags
        b.childSafe === true
      )
    },
  },
  {
    slug: 'playas-para-perros',
    title: 'Playas para perros',
    description: 'Playas caninas oficiales, donde los perros pueden bañarse.',
    metaDescription:
      'Playas para perros en Murcia. Encuentra las playas caninas oficiales de la Costa Cálida.',
    en: {
      slug: 'dog-beaches',
      title: 'Dog beaches',
      description: 'Official dog beaches, where dogs are allowed to swim.',
      metaDescription:
        'Dog beaches in Murcia. Find the official dog-friendly beaches of the Costa Cálida.',
    },
    // Playa La Calera
    coverBeachCode: '524',
    filterFn: (b) => b.dogFriendly,
  },
  {
    slug: 'playas-nudistas',
    title: 'Playas nudistas',
    description: 'Playas nudistas y de práctica libre de la Región de Murcia.',
    metaDescription:
      'Playas nudistas en Murcia. Descubre las playas naturistas de la Costa Cálida.',
    en: {
      slug: 'nudist-beaches',
      title: 'Nudist beaches',
      description: 'Nudist and clothing-optional beaches in the Murcia region.',
      metaDescription:
        'Nudist beaches in Murcia. Find the naturist beaches of the Costa Cálida.',
    },
    filterFn: (b) => b.nudist,
  },
  {
    slug: 'con-chiringuito',
    title: 'Con chiringuito',
    description: 'Playas con chiringuito o restaurante a pie de arena.',
    metaDescription:
      'Playas con chiringuito en Murcia. Come y bebe frente al mar en la Costa Cálida.',
    en: {
      slug: 'beach-bars',
      title: 'With a beach bar',
      description:
        'Beaches with a chiringuito or restaurant right on the sand.',
      metaDescription:
        'Beaches with a beach bar in Murcia. Eat and drink by the sea on the Costa Cálida.',
    },
    filterFn: (b) => b.services.includes(SERVICE_CHIRINGUITO),
  },
  {
    slug: 'bandera-azul',
    title: 'Bandera Azul',
    description: 'Certificadas por calidad del agua, servicios y gestión.',
    metaDescription:
      'Playas Bandera Azul en Murcia. Las playas con mejor calidad certificada de la Costa Cálida.',
    en: {
      slug: 'blue-flag',
      title: 'Blue Flag',
      description: 'Certified for water quality, services and management.',
      metaDescription:
        'Blue Flag beaches in Murcia. The beaches with the best certified quality on the Costa Cálida.',
    },
    filterFn: (b) => b.certifications?.includes('blue-flag') ?? false,
  },
  {
    slug: 'snorkel',
    title: 'Para hacer snorkel',
    description: 'Playas y calas con fondos para ver con gafas y tubo.',
    metaDescription:
      'Mejores playas para snorkel en Murcia. Fondos marinos y aguas cristalinas en la Costa Cálida.',
    en: {
      slug: 'snorkelling',
      title: 'For snorkelling',
      description: 'Beaches and coves with seabeds worth a mask and snorkel.',
      metaDescription:
        'The best snorkelling beaches in Murcia. Seabeds and clear water on the Costa Cálida.',
    },
    filterFn: (b) => {
      const tags = b.tags ?? []
      return (
        tags.includes(TAG_SNORKEL) ||
        // Snorkel is listed as an activity almost everywhere; rocky Mediterranean
        // seabeds are where it is actually worth it.
        (b.activities.includes(ACTIVITY_SNORKELING) &&
          b.sea === SEA_MEDITERRANEO &&
          (tags.includes(TAG_ROCOSA) || tags.includes(TAG_ACANTILADOS)))
      )
    },
  },
  {
    slug: 'deportes-acuaticos',
    title: 'Deportes acuáticos',
    description: 'Playas para vela, windsurf, kitesurf y buceo.',
    metaDescription:
      'Deportes acuáticos en playas de Murcia. Vela, windsurf, kitesurf y buceo.',
    en: {
      slug: 'water-sports',
      title: 'Water sports',
      description: 'Beaches for sailing, windsurfing, kitesurfing and diving.',
      metaDescription:
        'Water sports on the beaches of Murcia. Sailing, windsurfing, kitesurfing and diving.',
    },
    // Playa Cala de Leño
    coverBeachCode: '642',
    filterFn: (b) =>
      [
        ACTIVITY_SAILING,
        ACTIVITY_WINDSURF,
        ACTIVITY_KITESURF,
        ACTIVITY_DIVING,
      ].some((activity) => b.activities.includes(activity)),
  },
  {
    slug: 'mejores-atardeceres',
    title: 'Mejores atardeceres',
    description: 'Playas orientadas al oeste, con el sol poniéndose en el mar.',
    metaDescription:
      'Mejores atardeceres en playas de Murcia. Puestas de sol impresionantes en la Costa Cálida.',
    en: {
      slug: 'best-sunsets',
      title: 'Best sunsets',
      description: 'West-facing beaches where the sun sets over the sea.',
      metaDescription:
        'The best sunsets on the beaches of Murcia. Striking sunsets on the Costa Cálida.',
    },
    filterFn: (b) => {
      const tags = b.tags ?? []
      return (
        tags.includes(TAG_PUESTA_SOL) ||
        b.orientation === 'west' ||
        b.orientation === 'southwest'
      )
    },
  },
  {
    slug: 'playas-tranquilas',
    title: 'Playas poco masificadas',
    description: 'Playas que no se llenan ni en pleno verano.',
    metaDescription:
      'Playas tranquilas y poco masificadas en Murcia. Encuentra tu rincón de paz en la Costa Cálida.',
    en: {
      slug: 'quiet-beaches',
      title: 'Uncrowded beaches',
      description: 'Beaches that do not fill up even in high summer.',
      metaDescription:
        'Quiet, uncrowded beaches in Murcia. Find your own peaceful spot on the Costa Cálida.',
    },
    filterFn: (b) => b.occupancyLevel === 'low',
  },
  {
    slug: 'accesibles',
    title: 'Playas accesibles',
    description: 'Con rampas, pasarelas, sillas anfibias o baño asistido.',
    metaDescription:
      'Playas accesibles en Murcia. Rampas, pasarelas y servicios adaptados en la Costa Cálida.',
    en: {
      slug: 'accessible-beaches',
      title: 'Accessible beaches',
      description:
        'With ramps, walkways, amphibious chairs or assisted bathing.',
      metaDescription:
        'Accessible beaches in Murcia. Ramps, walkways and adapted services on the Costa Cálida.',
    },
    filterFn: (b) => {
      const tags = b.tags ?? []
      return (
        tags.includes(TAG_ACCESIBLE) ||
        b.services.includes(SERVICE_WHEELCHAIR_RAMP) ||
        b.services.includes(SERVICE_ASSISTED_BATHING)
      )
    },
  },
  {
    slug: 'playas-fotogenicas',
    title: 'Playas fotogénicas',
    description: 'Las playas más fotografiadas de la Región de Murcia.',
    metaDescription:
      'Playas más bonitas y fotogénicas de Murcia. Paisajes espectaculares en la Costa Cálida.',
    en: {
      slug: 'photogenic-beaches',
      title: 'Photogenic beaches',
      description: 'The most photographed beaches in the Region of Murcia.',
      metaDescription:
        'The most beautiful and photogenic beaches in Murcia. Spectacular scenery on the Costa Cálida.',
    },
    filterFn: (b) => {
      const tags = b.tags ?? []
      return tags.includes(TAG_FOTOGENICA)
    },
  },
]

export const allCollections: Collection[] = [...seaCollections, ...collections]

export function getCollectionBySlug(slug: string): Collection | undefined {
  return allCollections.find((c) => c.slug === slug)
}

export function filterBeachesByCollection(
  beaches: Beach[],
  collection: Collection,
): Beach[] {
  return beaches.filter(collection.filterFn)
}
