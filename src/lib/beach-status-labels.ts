import type { Messages } from '@/i18n/locale'
import type { BeachFlag, SeaState } from '@/lib/beach-status-112'

export const FlagLabels: Record<BeachFlag, string> = {
  VERDE: 'Bandera verde',
  AMARILLA: 'Bandera amarilla',
  ROJA: 'Bandera roja',
  'PLAYA CERRADA': 'Playa cerrada',
  'SIN BANDERA': 'Sin bandera',
}

export const SeaStateLabels: Record<SeaState, string> = {
  BUENO: 'Mar en calma',
  REGULAR: 'Mar moderado',
  MALO: 'Mar agitado',
  'SIN ESTADO': 'Estado desconocido',
}

/** The label sets above per locale; new code reads these. */
export const FlagMessages: Messages<Record<BeachFlag, string>> = {
  es: FlagLabels,
  en: {
    VERDE: 'Green flag',
    AMARILLA: 'Yellow flag',
    ROJA: 'Red flag',
    'PLAYA CERRADA': 'Beach closed',
    'SIN BANDERA': 'No flag',
  },
}

export const SeaStateMessages: Messages<Record<SeaState, string>> = {
  es: SeaStateLabels,
  en: {
    BUENO: 'Calm sea',
    REGULAR: 'Moderate sea',
    MALO: 'Rough sea',
    'SIN ESTADO': 'Unknown state',
  },
}

export const STATUS_SOURCE_URL = 'https://www.112rmurcia.es/'

const FIRST_FLAG_MONTH = 5
const LAST_FLAG_MONTH = 8

/** June to September, when the 112 feed publishes flags. */
export const isFlagSeason = (date: Date): boolean =>
  date.getMonth() >= FIRST_FLAG_MONTH && date.getMonth() <= LAST_FLAG_MONTH

export const OFF_SEASON_FLAG_NOTE =
  'Bandera del 112: se publica de junio a septiembre.'

export const OffSeasonFlagNoteMessages: Messages<string> = {
  es: OFF_SEASON_FLAG_NOTE,
  en: 'Flag from 112: published from June to September.',
}
