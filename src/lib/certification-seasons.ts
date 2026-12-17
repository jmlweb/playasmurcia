import type { Certification } from '@/types/beach'

// Written by scripts/add-certifications.js on each yearly refresh.
import certificationSeasons from '../../data/certification-seasons.json'

const seasonYears: Partial<Record<Certification, number>> = certificationSeasons

// The newest list on file stands for the current season, so nothing here
// depends on the clock
const currentSeasonYear = Math.max(...Object.values(seasonYears))

/** True when a newer list of another certification exists, so this one may be out of date */
export const isCertificationSeasonOld = (
  certification: Certification,
): boolean => {
  const year = seasonYears[certification]
  return year !== undefined && year < currentSeasonYear
}

export const getCertificationSeasonYear = (
  certification: Certification,
): number | undefined => seasonYears[certification]
