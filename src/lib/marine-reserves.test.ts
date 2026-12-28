import { describe, expect, it } from 'vitest'

import { getMarineReserveForZone } from './marine-reserves'

describe('getMarineReserveForZone', () => {
  it('finds the reserve of a zone and none elsewhere', () => {
    expect(getMarineReserveForZone('cabo-de-palos')?.createdYear).toBe(1995)
    expect(getMarineReserveForZone('calblanque')).toBeUndefined()
    expect(getMarineReserveForZone(undefined)).toBeUndefined()
  })

  it('translates the prose and keeps the name, the figures and the links', () => {
    const spanish = getMarineReserveForZone('cabo-de-palos')
    const english = getMarineReserveForZone('cabo-de-palos', 'en')
    expect(english?.name).toBe(spanish?.name)
    expect(english?.areaHectares).toBe(spanish?.areaHectares)
    expect(english?.summary).toContain('Marine reserve of fishing interest')
    expect(english?.integralZone).toContain('half a nautical mile')
    expect(english?.diving).toContain('30 dives a day in high season')
    expect(english?.note).toContain('168 ha')
    expect(english?.sources.map((source) => source.url)).toEqual(
      spanish?.sources.map((source) => source.url),
    )
    english?.sources.forEach((source, index) => {
      expect(source.label).not.toBe(spanish?.sources[index]!.label)
    })
  })
})
