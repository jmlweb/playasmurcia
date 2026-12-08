// Renfe Cercanías Cartagena line 1 for the beaches near its Mar Menor stations.
// Figures come from scripts/cercanias-cartagena-timetable.ts; see docs/data-schema.md.
import train from '../../data/train-access.json'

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

export const getTrainAccess = (beachCode: string): TrainAccess | undefined =>
  beachValues[beachCode]

/** "unos 300 m" under a kilometre, "unos 1,6 km" above; always rounded. */
export const formatWalkDistance = (meters: number): string =>
  meters < 1000
    ? `unos ${String(Math.round(meters / 50) * 50)} m`
    : `unos ${(meters / 1000).toFixed(1).replace('.', ',')} km`

const longDate = new Intl.DateTimeFormat('es-ES', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

export const formatTimetableDate = (isoDate: string): string =>
  longDate.format(new Date(`${isoDate}T00:00:00Z`))
