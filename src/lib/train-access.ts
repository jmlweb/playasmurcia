// Renfe Cercanías Cartagena line 1 for the beaches near its Mar Menor stations.
// Figures come from scripts/cercanias-cartagena-timetable.ts; see docs/data-schema.md.
import {
  DEFAULT_LOCALE,
  INTL_LOCALE,
  type Locale,
  type Messages,
} from '@/i18n/locale'

import train from '../../data/train-access.json'
import trainEn from '../../data/translations/en/train-access.json'

export type TrainAccess = {
  station: string
  /** Straight line from the beach coordinates to the station, in metres */
  distanceMeters: number
}

const beachValues: Record<string, TrainAccess> = train.beaches

export const trainLine = {
  name: train.line,
  operator: train.operator,
  stationCount: train.stationCount,
  journeyMinutes: train.journeyMinutes,
  trainsPerDirection: train.trainsPerDirection,
  weekdayFirstFromCartagena: train.weekdayFirstFromCartagena,
  weekdayLastFromLosNietos: train.weekdayLastFromLosNietos,
  /** ISO dates the published timetable covers */
  timetableFrom: train.timetableFrom,
  timetableUntil: train.timetableUntil,
  map: { label: train.mapLabel, url: train.mapUrl },
  timetable: { label: train.timetableLabel, url: train.timetableUrl },
}

/** The line with its name and source labels in the given language. */
export const getTrainLine = (locale: Locale = DEFAULT_LOCALE) =>
  locale === DEFAULT_LOCALE
    ? trainLine
    : {
        ...trainLine,
        name: trainEn._meta.line,
        map: { ...trainLine.map, label: trainEn._meta.mapLabel },
        timetable: {
          ...trainLine.timetable,
          label: trainEn._meta.timetableLabel,
        },
      }

export const getTrainAccess = (beachCode: string): TrainAccess | undefined =>
  beachValues[beachCode]

const WalkDistanceMessages: Messages<{ about: string; decimal: string }> = {
  es: { about: 'unos', decimal: ',' },
  en: { about: 'about', decimal: '.' },
}

/** "unos 300 m" under a kilometre, "unos 1,6 km" above; always rounded. */
export const formatWalkDistance = (
  meters: number,
  locale: Locale = DEFAULT_LOCALE,
): string => {
  const { about, decimal } = WalkDistanceMessages[locale]
  return meters < 1000
    ? `${about} ${String(Math.round(meters / 50) * 50)} m`
    : `${about} ${(meters / 1000).toFixed(1).replace('.', decimal)} km`
}

const toLongDate = (locale: Locale) =>
  new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })

const longDate: Messages<Intl.DateTimeFormat> = {
  es: toLongDate('es'),
  en: toLongDate('en'),
}

export const formatTimetableDate = (
  isoDate: string,
  locale: Locale = DEFAULT_LOCALE,
): string => longDate[locale].format(new Date(`${isoDate}T00:00:00Z`))
