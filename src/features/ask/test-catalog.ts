import type { BeachCatalog } from '@/features/webmcp/resolve-search'
import type { Beach } from '@/types/beach'

/** A small catalog with the real names the ask tests rely on. */
export const testCatalog: BeachCatalog = {
  municipalities: [
    { id: '30016', name: 'Cartagena' },
    { id: '30003', name: 'Águilas' },
  ],
  seas: [
    { name: 'Mar Mediterráneo', jellyfishRisk: '' },
    { name: 'Mar Menor', jellyfishRisk: '' },
  ],
  services: [
    { id: 'showers', name: 'Duchas', icon: '' },
    { id: 'chiringuito', name: 'Chiringuito', icon: '' },
  ],
  activities: [
    { id: 'swimming', name: 'Natación', icon: '' },
    { id: 'windsurf', name: 'Windsurf', icon: '' },
    { id: 'diving', name: 'Buceo', icon: '' },
  ],
  tags: [
    { id: 'calas', name: 'Calas' },
    { id: 'familiar', name: 'Familiar' },
    { id: 'puesta-sol', name: 'Puesta de sol' },
  ],
}

export function testBeach(overrides: Partial<Beach>): Beach {
  return {
    code: 'b',
    name: 'Playa',
    municipality: 0,
    sea: 0,
    coordinates: [37.6, -1],
    soilType: '',
    nudist: false,
    promenade: false,
    anchorageZone: false,
    dogFriendly: false,
    lifeguard: false,
    services: [],
    activities: [],
    description: '',
    access: '',
    nearby: [],
    orientation: '',
    instagramHashtag: '',
    recommendationScore: 0,
    ...overrides,
  }
}
