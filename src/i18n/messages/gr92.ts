import type { Messages } from '@/i18n/locale'

type Gr92Messages = {
  documentTitle: string
  description: (lengthText: string, stageCount: number) => string
  heroAlt: string
  heading: string
  heroLead: (start: string, end: string) => string
  figuresTitle: string
  endToEnd: string
  stages: string
  municipalities: string
  /** "A, B y C" */
  list: (items: readonly string[]) => string
  stagesTitle: (stageCount: number) => string
  stagesLead: string
  stagePointBeaches: string
  stagePointNote: string
  beachesTitle: string
  sourceAndNotes: string
  /** Followed by the linked guide */
  sourceBefore: string
  sourceAfter: (year: number, stagesBy: string) => string
  stripLabel: string
  stageWord: string
  stage: (number: number) => string
  /** The guide's difficulty wording ("Baja", "Baja-media", "Alta") as shown on a stage */
  difficulty: (difficulty: string) => string
  /** The same inside a sentence: "dificultad baja" */
  difficultyPhrase: (difficulty: string) => string
  /** Before a point the stage passes through */
  via: string
  /** Before the point the stage ends at */
  to: string
}

const joinList = (items: readonly string[], and: string): string =>
  items.length < 2
    ? items.join('')
    : `${items.slice(0, -1).join(', ')} ${and} ${items[items.length - 1]}`

// Keyed by the guide's Spanish wording in lower case; an unknown value is
// shown as the guide wrote it rather than dropped
const DIFFICULTY_EN: Readonly<Record<string, string>> = {
  baja: 'Low',
  'baja-media': 'Low to medium',
  media: 'Medium',
  'media-alta': 'Medium to high',
  alta: 'High',
}

const difficultyEn = (difficulty: string): string => {
  const key = difficulty.toLowerCase()
  const known = Object.hasOwn(DIFFICULTY_EN, key)
    ? DIFFICULTY_EN[key]
    : undefined
  return known ?? difficulty
}

export const gr92Messages: Messages<Gr92Messages> = {
  es: {
    documentTitle: 'GR-92, el sendero de la Costa Cálida - Playas de Murcia',
    description: (lengthText, stageCount) =>
      `El GR-92 recorre ${lengthText} de la costa de la Región de Murcia en ${String(stageCount)} etapas, de San Pedro del Pinatar a Águilas. Etapas, distancias y playas del recorrido.`,
    heroAlt: 'Costa de Calblanque sobre la playa Negrete',
    heading: 'GR-92, el sendero de la Costa Cálida',
    heroLead: (start, end) => `De la ${start}, a ${end}.`,
    figuresTitle: 'La costa entera, a pie',
    endToEnd: 'De punta a punta',
    stages: 'Etapas',
    municipalities: 'Municipios',
    list: (items) => joinList(items, 'y'),
    stagesTitle: (stageCount) => `Las ${String(stageCount)} etapas`,
    stagesLead:
      'La guía recomienda las etapas de dificultad alta solo a personas expertas.',
    stagePointBeaches: 'Playas en los puntos de etapa',
    stagePointNote:
      'Solo figuran las playas y localidades que la guía nombra como punto de etapa; el sendero pasa junto a muchas más.',
    beachesTitle: 'Las playas del camino',
    sourceAndNotes: 'Fuente y avisos',
    sourceBefore: 'Longitud y etapas según el',
    sourceAfter: (year, stagesBy) =>
      `(${String(year)}). El reparto en etapas es la propuesta de la editorial ${stagesBy}. Los tiempos son aproximados y la guía recomienda las etapas de dificultad alta solo a personas expertas.`,
    stripLabel: 'Etapas a escala, de norte a sur',
    stageWord: 'Etapa',
    stage: (number) => `Etapa ${String(number)}`,
    difficulty: (difficulty) => difficulty,
    difficultyPhrase: (difficulty) => `dificultad ${difficulty.toLowerCase()}`,
    via: 'por',
    to: 'a',
  },
  en: {
    documentTitle: 'GR-92, the Costa Cálida trail - Playas de Murcia',
    description: (lengthText, stageCount) =>
      `The GR-92 runs for ${lengthText} along the coast of the Region of Murcia in ${String(stageCount)} stages, from San Pedro del Pinatar to Águilas. Stages, distances and beaches along the route.`,
    heroAlt: 'The Calblanque coast above Playa Negrete',
    heading: 'GR-92, the Costa Cálida trail',
    heroLead: (start, end) => `From ${start} to ${end}.`,
    figuresTitle: 'The whole coast, on foot',
    endToEnd: 'End to end',
    stages: 'Stages',
    municipalities: 'Municipalities',
    list: (items) => joinList(items, 'and'),
    stagesTitle: (stageCount) => `The ${String(stageCount)} stages`,
    stagesLead:
      'The guide recommends the high-difficulty stages only for experts.',
    stagePointBeaches: 'Beaches at the stage points',
    stagePointNote:
      'Only the beaches and places the guide names as stage points are listed; the trail passes many more.',
    beachesTitle: 'The beaches along the way',
    sourceAndNotes: 'Source and notes',
    sourceBefore: 'Length and stages according to the',
    sourceAfter: (year, stagesBy) =>
      `(${String(year)}). The division into stages is the proposal of the publisher ${stagesBy}. Times are approximate and the guide recommends the high-difficulty stages only for experts.`,
    stripLabel: 'Stages to scale, from north to south',
    stageWord: 'Stage',
    stage: (number) => `Stage ${String(number)}`,
    difficulty: difficultyEn,
    difficultyPhrase: (difficulty) =>
      `${difficultyEn(difficulty).toLowerCase()} difficulty`,
    via: 'via',
    to: 'to',
  },
}
