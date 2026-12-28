// Marine reserves shown at zone level; see docs/data-schema.md.
import { DEFAULT_LOCALE, type Locale } from '@/i18n/locale'

import reserves from '../../data/marine-reserves.json'
import reservesEn from '../../data/translations/en/marine-reserves.json'

export type MarineReserve = {
  name: string
  /** Zone ids from data/zones.json whose beaches get the notice */
  zones: string[]
  areaHectares: number
  createdYear: number
  summary: string
  integralZone: string
  diving: string
  sources: { label: string; url: string }[]
  note?: string
}

const values: Record<string, MarineReserve> = reserves.values

// English copy of the prose; the reserve name is a proper name and stays
type MarineReserveCopy = {
  summary: string
  integralZone: string
  diving: string
  /** One label per entry of `sources`, in the same order */
  sourceLabels: string[]
  note?: string
}

const valuesEn: Record<string, MarineReserveCopy> = reservesEn

const localizeReserve = (
  id: string,
  reserve: MarineReserve,
  locale: Locale,
): MarineReserve => {
  const copy = Object.hasOwn(valuesEn, id) ? valuesEn[id] : undefined
  if (locale === DEFAULT_LOCALE || !copy) return reserve
  const { summary, integralZone, diving, sourceLabels, note } = copy
  return {
    ...reserve,
    summary,
    integralZone,
    diving,
    sources: reserve.sources.map((source, index) => ({
      ...source,
      label: sourceLabels[index] ?? source.label,
    })),
    ...(note !== undefined && { note }),
  }
}

export const getMarineReserveForZone = (
  zone: string | undefined,
  locale: Locale = DEFAULT_LOCALE,
): MarineReserve | undefined => {
  if (zone === undefined) return undefined
  const match = Object.entries(values).find(([, reserve]) =>
    reserve.zones.includes(zone),
  )
  return match && localizeReserve(match[0], match[1], locale)
}
