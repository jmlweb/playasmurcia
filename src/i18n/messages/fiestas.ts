import type { Messages } from '@/i18n/locale'

/** Editorial copy of one fiesta; the official data is in municipality-facts.json */
export type FiestaCopy = {
  /** When it is usually held, as short prose; dates move every year */
  when: string
  /** One sentence on what a visitor sees */
  description: string
}

/** Key of one fiesta: names repeat across municipalities (Semana Santa) */
export const fiestaCopyId = (ineCode: string, name: string): string =>
  `${ineCode}/${name}`

export const fiestaCopy: Messages<Readonly<Record<string, FiestaCopy>>> = {
  es: {
    '30003/Carnaval': {
      when: 'Febrero o marzo, antes de la Cuaresma',
      description:
        'Desfiles de comparsas, la Mussona y la batalla de Don Carnal y Doña Cuaresma, entre cuerva y cascarones de confeti.',
    },
    '30016/Semana Santa': {
      when: 'Marzo o abril, desde el Viernes de Dolores',
      description:
        'Procesiones de californios y marrajos, conocidas por el orden de sus tercios y por los tronos cubiertos de flor y de luz.',
    },
    '30016/Carthagineses y Romanos': {
      when: 'Segunda quincena de septiembre',
      description:
        'Diez días que recrean la fundación de Qart Hadasht y su conquista por Roma, con tropas, legiones y un campamento festero.',
    },
    '30016/Carnavales': {
      when: 'Febrero o marzo, antes de la Cuaresma',
      description:
        'Comparsas, chirigotas y un gran pasacalles por el centro de la ciudad.',
    },
    '30024/Semana Santa': {
      when: 'Marzo o abril',
      description:
        'Desfiles bíblico-pasionales con caballos, carrozas y mantos bordados en seda, en los que rivalizan el Paso Blanco y el Paso Azul.',
    },
    '30024/Fiestas de San Clemente': {
      when: 'Noviembre, con día grande el 23',
      description:
        'Fiestas patronales con desfiles de musulmanes, judíos y cristianos que recuerdan la toma de la ciudad en 1244.',
    },
    '30035/Festival Internacional de Jazz de San Javier': {
      when: 'Finales de junio y julio',
      description:
        'Conciertos nocturnos de jazz, blues y soul en el auditorio del Parque Almansa.',
    },
    '30035/Festival de Teatro, Música y Danza': {
      when: 'Agosto',
      description:
        'Teatro, música y danza al aire libre en el auditorio del Parque Almansa.',
    },
    '30035/Romería de San Blas (Santiago de la Ribera)': {
      when: 'En torno al 3 de febrero',
      description: 'Romería en honor a san Blas en Santiago de la Ribera.',
    },
    '30036/Fiestas de la Virgen del Carmen': {
      when: 'Julio, con día grande el 16',
      description:
        'Procesión marítima por el Mar Menor: los barcos acompañan a la patrona de los pescadores.',
    },
    '30036/Semana Santa del Mar Menor': {
      when: 'Marzo o abril',
      description:
        'Las procesiones de San Pedro del Pinatar, a orillas del Mar Menor.',
    },
    '30041/Festival del Cante de las Minas': {
      when: 'Primeros de agosto',
      description:
        'Uno de los grandes festivales flamencos: su concurso premia el mejor cante con la Lámpara Minera.',
    },
    '30041/Procesión del Cristo de los Mineros': {
      when: 'Marzo o abril, la noche del Jueves Santo',
      description:
        'Procesión en la que se cantan saetas y cantes mineros al paso del Cristo.',
    },
    '30902/Semana Internacional de la Huerta': {
      when: 'Agosto, desde mediados de mes',
      description:
        'Festival de folclore con grupos de varios países, gastronomía y tradiciones de la huerta.',
    },
    '30902/Incursiones Berberiscas en el Mar Menor': {
      when: 'Marzo o abril, en Semana Santa',
      description:
        'Recreación de los desembarcos de piratas berberiscos en el Mar Menor, con mercado y desfiles.',
    },
  },
  en: {
    '30003/Carnaval': {
      when: 'February or March, before Lent',
      description:
        'Parades of costumed troupes, the Mussona and the battle of Don Carnal and Doña Cuaresma, with cuerva punch and confetti-filled eggshells.',
    },
    '30016/Semana Santa': {
      when: 'March or April, from the Friday before Palm Sunday',
      description:
        'Processions of the Californio and Marrajo brotherhoods, known for the strict order of their ranks and for floats covered in flowers and light.',
    },
    '30016/Carthagineses y Romanos': {
      when: 'Second half of September',
      description:
        'Ten days that re-enact the founding of Qart Hadasht and its conquest by Rome, with troops, legions and a festival camp.',
    },
    '30016/Carnavales': {
      when: 'February or March, before Lent',
      description:
        'Costumed troupes, satirical singing groups and a large street parade through the city centre.',
    },
    '30024/Semana Santa': {
      when: 'March or April',
      description:
        'Biblical and Passion parades with horses, chariots and silk-embroidered cloaks, in which the Paso Blanco and the Paso Azul compete.',
    },
    '30024/Fiestas de San Clemente': {
      when: 'November, with the main day on the 23rd',
      description:
        'Patron saint festivities with parades of Muslims, Jews and Christians that recall the taking of the city in 1244.',
    },
    '30035/Festival Internacional de Jazz de San Javier': {
      when: 'Late June and July',
      description:
        'Evening jazz, blues and soul concerts in the Parque Almansa auditorium.',
    },
    '30035/Festival de Teatro, Música y Danza': {
      when: 'August',
      description:
        'Open-air theatre, music and dance in the Parque Almansa auditorium.',
    },
    '30035/Romería de San Blas (Santiago de la Ribera)': {
      when: 'Around 3 February',
      description:
        'Pilgrimage in honour of Saint Blaise in Santiago de la Ribera.',
    },
    '30036/Fiestas de la Virgen del Carmen': {
      when: 'July, with the main day on the 16th',
      description:
        "Sea procession on the Mar Menor: boats escort the fishermen's patron saint.",
    },
    '30036/Semana Santa del Mar Menor': {
      when: 'March or April',
      description:
        'The Holy Week processions of San Pedro del Pinatar, on the shore of the Mar Menor.',
    },
    '30041/Festival del Cante de las Minas': {
      when: 'Early August',
      description:
        'One of the major flamenco festivals: its contest awards the Lámpara Minera to the best singer.',
    },
    '30041/Procesión del Cristo de los Mineros': {
      when: 'March or April, on the night of Maundy Thursday',
      description:
        'Procession in which saetas and mining songs are sung as the Christ passes.',
    },
    '30902/Semana Internacional de la Huerta': {
      when: 'August, from the middle of the month',
      description:
        'Folk festival with groups from several countries, food and the traditions of the market gardens.',
    },
    '30902/Incursiones Berberiscas en el Mar Menor': {
      when: 'March or April, during Holy Week',
      description:
        'Re-enactment of the Berber pirate landings on the Mar Menor, with a market and parades.',
    },
  },
}
