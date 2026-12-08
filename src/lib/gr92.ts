// Curated from the ITREM guide; see docs/data-schema.md (GR-92 trail).
import trail from '../../data/gr92.json'

export type Gr92Stage = {
  number: number
  /** Stage points as the guide names them */
  route: string
  km: number
  difficulty: string
  duration: string
}

export const GR92_PATH = '/gr-92'

export const gr92 = {
  source: { label: trail.source, url: trail.sourceUrl, year: trail.sourceYear },
  stagesBy: trail.stagesBy,
  /** The guide's own wording; the stage lengths add up to 179.55 km */
  lengthText: trail.lengthText,
  start: trail.start,
  end: trail.end,
  stages: trail.stages satisfies Gr92Stage[],
}

const beachNotes: Record<string, string> = trail.beaches

/** Codes of the beaches the guide names as stage points, in trail order. */
export const gr92BeachCodes: string[] = [
  '666',
  '570',
  '560',
  '582',
  '524',
  '639',
]

/** What the guide says of the trail at this beach, or undefined off the stage points. */
export const getGr92Note = (beachCode: string): string | undefined =>
  beachNotes[beachCode]

/** "10,75 km": Spanish decimal comma, no trailing zeros. */
export const formatStageKm = (km: number): string =>
  `${String(km).replace('.', ',')} km`
