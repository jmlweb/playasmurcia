// Lifeguard periods and hours per beach from the yearly Plan COPLA annex; see docs/data-schema.md.
import lifeguardSeasons from '../../data/lifeguard-seasons.json'

export type LifeguardPeriod = {
  /** Dates as the annex states them, in Spanish display form */
  dates: string
  /** Daily service hours; absent when the annex gives none for the period */
  hours?: string
}

export type LifeguardSeason = {
  periods: LifeguardPeriod[]
}

const seasons: Record<string, LifeguardSeason> = lifeguardSeasons.values

export const lifeguardSeasonSource = {
  label: lifeguardSeasons.sourceLabel,
  url: lifeguardSeasons.sourceUrl,
  /** Year of the operativo: the dates are republished every summer */
  year: lifeguardSeasons.year,
}

export const getLifeguardSeason = (code: string): LifeguardSeason | undefined =>
  seasons[code]

export const formatLifeguardPeriod = ({
  dates,
  hours,
}: LifeguardPeriod): string => (hours ? `${dates}: ${hours}` : dates)
