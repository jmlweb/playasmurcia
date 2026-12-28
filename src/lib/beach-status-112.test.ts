import { readFileSync } from 'node:fs'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// ---------------------------------------------------------------------------
// Helpers re-exported for testing via internal imports
// We test via the public API and module internals where accessible.
// ---------------------------------------------------------------------------

// Mock fetch globally before importing the module so the cache is fresh
const mockFetch = vi.fn()
vi.stubGlobal('fetch', mockFetch)

// We need to re-import after setting up the global mock. Use dynamic import.
async function freshModule() {
  // Clear module registry to reset the in-module cache between tests
  vi.resetModules()
  return import('./beach-status-112')
}

// ---------------------------------------------------------------------------
// Fixtures
// ---------------------------------------------------------------------------

function buildXml(
  entries: Partial<{
    id: string
    dia: string
    hora: string
    municipio: string
    playa: string
    bandera: string
    estadoMar: string
  }>[],
) {
  const blocks = entries
    .map(
      (e) => `
  <banderas>
    <id>${e.id ?? '1'}</id>
    <dia>${e.dia ?? '01/08/2025'}</dia>
    <hora>${e.hora ?? '10:00'}</hora>
    <municipio>${e.municipio ?? 'AGUILAS'}</municipio>
    <playa>${e.playa ?? 'CALABARDINA'}</playa>
    <bandera>${e.bandera ?? 'VERDE'}</bandera>
    <estadoMar>${e.estadoMar ?? 'BUENO'}</estadoMar>
  </banderas>`,
    )
    .join('')
  return `<banderasplayas>${blocks}</banderasplayas>`
}

function recentDate() {
  const d = new Date()
  const day = String(d.getDate()).padStart(2, '0')
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const year = String(d.getFullYear())
  return `${day}/${month}/${year}`
}

function staleDate() {
  return dateDaysFromToday(-10)
}

// A day past the end of last month that `new Date` silently rolls to today
function overflowingDayThatRollsToToday() {
  const today = new Date()
  const lastMonth = new Date(today.getFullYear(), today.getMonth(), 0)
  const day = String(lastMonth.getDate() + today.getDate())
  const month = String(lastMonth.getMonth() + 1).padStart(2, '0')
  const year = String(lastMonth.getFullYear())
  return `${day}/${month}/${year}`
}

function dateDaysFromToday(offsetDays: number) {
  const d = new Date()
  d.setDate(d.getDate() + offsetDays)
  const day = String(d.getDate()).padStart(2, '0')
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const year = String(d.getFullYear())
  return `${day}/${month}/${year}`
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('getBeachStatus', () => {
  beforeEach(() => {
    mockFetch.mockReset()
  })

  afterEach(() => {
    vi.resetModules()
  })

  it('throws when fetch fails', async () => {
    mockFetch.mockRejectedValueOnce(new Error('network error'))
    const { getBeachStatus } = await freshModule()
    await expect(getBeachStatus('Calabardina', 'Aguilas')).rejects.toThrow()
  })

  it('returns null when beach is not found in XML', async () => {
    const xml = buildXml([{ playa: 'CALABARDINA', municipio: 'AGUILAS' }])
    mockFetch.mockResolvedValueOnce({ ok: true, text: async () => xml })
    const { getBeachStatus } = await freshModule()
    const result = await getBeachStatus('Playa Inexistente', 'Aguilas')
    expect(result).toBeNull()
  })

  it('matches beach by case-insensitive name', async () => {
    const xml = buildXml([
      {
        playa: 'CALABARDINA',
        municipio: 'AGUILAS',
        bandera: 'VERDE',
        estadoMar: 'BUENO',
        dia: recentDate(),
        hora: '10:00',
      },
    ])
    mockFetch.mockResolvedValueOnce({ ok: true, text: async () => xml })
    const { getBeachStatus } = await freshModule()
    const result = await getBeachStatus('Calabardina', 'Aguilas')
    expect(result).not.toBeNull()
    expect(result?.flag).toBe('VERDE')
    expect(result?.seaState).toBe('BUENO')
    expect(result?.isOffSeason).toBe(false)
  })

  it('matches beach names with accents stripped', async () => {
    const xml = buildXml([
      {
        playa: 'BOLNUEVO',
        municipio: 'MAZARRON',
        bandera: 'AMARILLA',
        estadoMar: 'REGULAR',
        dia: recentDate(),
        hora: '11:30',
      },
    ])
    mockFetch.mockResolvedValueOnce({ ok: true, text: async () => xml })
    const { getBeachStatus } = await freshModule()
    const result = await getBeachStatus('Bolnuevo', 'Mazarrón')
    expect(result).not.toBeNull()
    expect(result?.flag).toBe('AMARILLA')
  })

  it('marks stale data as off-season', async () => {
    const xml = buildXml([
      {
        playa: 'CALABARDINA',
        municipio: 'AGUILAS',
        bandera: 'VERDE',
        estadoMar: 'BUENO',
        dia: staleDate(),
      },
    ])
    mockFetch.mockResolvedValueOnce({ ok: true, text: async () => xml })
    const { getBeachStatus } = await freshModule()
    const result = await getBeachStatus('Calabardina', 'Aguilas')
    expect(result).not.toBeNull()
    expect(result?.isOffSeason).toBe(true)
  })

  it.each([
    ['an unparseable', 'aa/bb/cccc'],
    ['an out-of-range day', overflowingDayThatRollsToToday()],
    ['a future', dateDaysFromToday(3)],
  ])('marks %s dia as off-season', async (_label, dia) => {
    const xml = buildXml([
      { playa: 'CALABARDINA', municipio: 'AGUILAS', bandera: 'ROJA', dia },
    ])
    mockFetch.mockResolvedValueOnce({ ok: true, text: async () => xml })
    const { getBeachStatus } = await freshModule()
    const result = await getBeachStatus('Calabardina', 'Aguilas')
    expect(result?.isOffSeason).toBe(true)
  })

  it("keeps tomorrow's dia current to absorb time-zone skew", async () => {
    const xml = buildXml([
      {
        playa: 'CALABARDINA',
        municipio: 'AGUILAS',
        dia: dateDaysFromToday(1),
      },
    ])
    mockFetch.mockResolvedValueOnce({ ok: true, text: async () => xml })
    const { getBeachStatus } = await freshModule()
    const result = await getBeachStatus('Calabardina', 'Aguilas')
    expect(result?.isOffSeason).toBe(false)
  })

  it('returns red flag data correctly', async () => {
    const xml = buildXml([
      {
        playa: 'PLAYA DE LEVANTE',
        municipio: 'CARTAGENA',
        bandera: 'ROJA',
        estadoMar: 'MALO',
        dia: recentDate(),
        hora: '09:00',
      },
    ])
    mockFetch.mockResolvedValueOnce({ ok: true, text: async () => xml })
    const { getBeachStatus } = await freshModule()
    const result = await getBeachStatus('Playa de Levante', 'Cartagena')
    expect(result?.flag).toBe('ROJA')
    expect(result?.seaState).toBe('MALO')
  })

  it('handles SIN BANDERA entries', async () => {
    const xml = buildXml([
      {
        playa: 'CALA DEL PINO',
        municipio: 'LOS ALCAZARES',
        bandera: 'SIN BANDERA',
        estadoMar: 'SIN ESTADO',
        dia: recentDate(),
      },
    ])
    mockFetch.mockResolvedValueOnce({ ok: true, text: async () => xml })
    const { getBeachStatus } = await freshModule()
    const result = await getBeachStatus('Cala del Pino', 'Los Alcázares')
    expect(result?.flag).toBe('SIN BANDERA')
    expect(result?.seaState).toBe('SIN ESTADO')
  })

  it('keeps PLAYA CERRADA entries as a closed beach', async () => {
    const xml = buildXml([
      {
        playa: 'PLAYA DE CALARREONA',
        municipio: 'AGUILAS',
        bandera: 'PLAYA CERRADA',
        estadoMar: 'SIN ESTADO',
        dia: recentDate(),
      },
    ])
    mockFetch.mockResolvedValueOnce({ ok: true, text: async () => xml })
    const { getBeachStatus } = await freshModule()
    const result = await getBeachStatus('Playa de Calarreona', 'Águilas')
    expect(result?.flag).toBe('PLAYA CERRADA')
  })

  it('throws when HTTP response is not ok', async () => {
    mockFetch.mockResolvedValueOnce({ ok: false, status: 503 })
    const { getBeachStatus } = await freshModule()
    await expect(getBeachStatus('Calabardina', 'Aguilas')).rejects.toThrow()
  })

  it('matches multiple entries and returns the correct one', async () => {
    const xml = buildXml([
      {
        playa: 'CALABARDINA',
        municipio: 'AGUILAS',
        bandera: 'VERDE',
        estadoMar: 'BUENO',
        dia: recentDate(),
      },
      {
        playa: 'LAS HIGUERICAS',
        municipio: 'AGUILAS',
        bandera: 'ROJA',
        estadoMar: 'MALO',
        dia: recentDate(),
      },
    ])
    mockFetch.mockResolvedValueOnce({ ok: true, text: async () => xml })
    const { getBeachStatus } = await freshModule()
    const result = await getBeachStatus('Las Higuericas', 'Aguilas')
    expect(result?.flag).toBe('ROJA')
  })
})

describe('segment-suffixed feed names', () => {
  beforeEach(() => {
    mockFetch.mockReset()
  })

  afterEach(() => {
    vi.resetModules()
  })

  async function statusFor(
    feed: Parameters<typeof buildXml>[0],
    beachName: string,
    municipalityName: string,
  ) {
    const xml = buildXml(feed.map((e) => ({ dia: recentDate(), ...e })))
    mockFetch.mockResolvedValueOnce({ ok: true, text: async () => xml })
    const { getBeachStatus } = await freshModule()
    return getBeachStatus(beachName, municipalityName)
  }

  it('matches a "Playa de" name to a "(…)" segment', async () => {
    const result = await statusFor(
      [{ playa: 'BOLNUEVO (CENTRO)', municipio: 'MAZARRON', bandera: 'ROJA' }],
      'Playa de Bolnuevo',
      'Mazarrón',
    )
    expect(result?.flag).toBe('ROJA')
  })

  it('matches I/II segments', async () => {
    const result = await statusFor(
      [{ playa: 'PONIENTE I', municipio: 'AGUILAS', bandera: 'AMARILLA' }],
      'Playa de Poniente',
      'Águilas',
    )
    expect(result?.flag).toBe('AMARILLA')
  })

  it('matches (LIMA n) segments', async () => {
    const result = await statusFor(
      [
        {
          playa: 'BARNUEVO (LIMA 1)',
          municipio: 'SAN JAVIER',
          bandera: 'VERDE',
        },
      ],
      'Playa Barnuevo',
      'San Javier',
    )
    expect(result?.flag).toBe('VERDE')
  })

  it('matches stacked I/II, (…) and (LIMA n) suffixes', async () => {
    const result = await statusFor(
      [
        {
          playa: 'COLON I (SUR) (LIMA 2)',
          municipio: 'SAN JAVIER',
          bandera: 'AMARILLA',
        },
      ],
      'Playa de Colón',
      'San Javier',
    )
    expect(result?.flag).toBe('AMARILLA')
  })

  it('picks the most severe flag among several segments', async () => {
    const result = await statusFor(
      [
        {
          playa: 'BOLNUEVO (CAMPING)',
          municipio: 'MAZARRON',
          bandera: 'VERDE',
        },
        { playa: 'BOLNUEVO (CENTRO)', municipio: 'MAZARRON', bandera: 'ROJA' },
        {
          playa: 'BOLNUEVO (OASIS)',
          municipio: 'MAZARRON',
          bandera: 'AMARILLA',
        },
      ],
      'Playa de Bolnuevo',
      'Mazarrón',
    )
    expect(result?.flag).toBe('ROJA')
  })

  it('ranks a closure above a red flag', async () => {
    const result = await statusFor(
      [
        {
          playa: 'ISLAS MENORES (LEVANTE)',
          municipio: 'CARTAGENA',
          bandera: 'ROJA',
        },
        {
          playa: 'ISLAS MENORES (PONIENTE)',
          municipio: 'CARTAGENA',
          bandera: 'PLAYA CERRADA',
        },
      ],
      'Playa de Islas Menores',
      'Cartagena',
    )
    expect(result?.flag).toBe('PLAYA CERRADA')
  })

  it('prefers a fresh segment over a stale, more severe sibling', async () => {
    const result = await statusFor(
      [
        { playa: 'PONIENTE I', dia: staleDate(), bandera: 'PLAYA CERRADA' },
        { playa: 'PONIENTE II', bandera: 'ROJA', estadoMar: 'MALO' },
      ],
      'Playa de Poniente',
      'Águilas',
    )
    expect(result).toMatchObject({
      flag: 'ROJA',
      date: recentDate(),
      isOffSeason: false,
    })
  })

  it('still ranks by severity when every segment is stale', async () => {
    const result = await statusFor(
      [
        { playa: 'PONIENTE I', dia: staleDate(), bandera: 'VERDE' },
        { playa: 'PONIENTE II', dia: staleDate(), bandera: 'ROJA' },
      ],
      'Playa de Poniente',
      'Águilas',
    )
    expect(result).toMatchObject({ flag: 'ROJA', isOffSeason: true })
  })

  it('does not match a longer name that only starts with the same word', async () => {
    const result = await statusFor(
      [
        {
          playa: 'PEDRUCHILLO (MAR MENOR) (LIMA 18)',
          municipio: 'SAN JAVIER',
        },
      ],
      'Playa Pedrucho',
      'San Javier',
    )
    expect(result).toBeNull()
  })

  it('does not treat the text in parentheses as the beach name', async () => {
    const result = await statusFor(
      [{ playa: 'ISLAS MENORES (LEVANTE)', municipio: 'CARTAGENA' }],
      'Playa de Levante',
      'Cartagena',
    )
    expect(result).toBeNull()
  })

  it('does not match a segment from another municipality', async () => {
    const result = await statusFor(
      [
        {
          playa: 'LAS SALINAS',
          municipio: 'SAN PEDRO DEL PINATAR',
          bandera: 'ROJA',
        },
        {
          playa: 'LAS SALINAS (ALCAZARES)',
          municipio: 'LOS ALCAZARES',
          bandera: 'VERDE',
        },
      ],
      'Playa de Las Salinas',
      'Los Alcázares',
    )
    expect(result?.flag).toBe('VERDE')
  })

  it('keeps a direct name match ahead of segment matches', async () => {
    const result = await statusFor(
      [
        {
          playa: 'TORRE DERRIBADA II (COTO)',
          municipio: 'SAN PEDRO DEL PINATAR',
          bandera: 'ROJA',
        },
        {
          playa: 'TORRE DERRIBADA',
          municipio: 'SAN PEDRO DEL PINATAR',
          bandera: 'VERDE',
        },
      ],
      'Playa de La Torre Derribada',
      'San Pedro del Pinatar',
    )
    expect(result?.flag).toBe('VERDE')
  })
})

describe('aliased feed names', () => {
  beforeEach(() => {
    mockFetch.mockReset()
  })

  afterEach(() => {
    vi.resetModules()
  })

  async function statusFor(
    feed: Parameters<typeof buildXml>[0],
    beachName: string,
    municipalityName: string,
  ) {
    const xml = buildXml(feed.map((e) => ({ dia: recentDate(), ...e })))
    mockFetch.mockResolvedValueOnce({ ok: true, text: async () => xml })
    const { getBeachStatus } = await freshModule()
    return getBeachStatus(beachName, municipalityName)
  }

  it('resolves El Rihuete to its two feed entries, most severe first', async () => {
    const result = await statusFor(
      [
        { playa: 'PUERTO - RIHUETE', municipio: 'MAZARRON', bandera: 'VERDE' },
        { playa: 'SILLAS DE RIHUETE', municipio: 'MAZARRON', bandera: 'ROJA' },
      ],
      'Playa de El Rihuete (Playa del Rigüete)',
      'Mazarrón',
    )
    expect(result?.flag).toBe('ROJA')
  })

  it('resolves Cala de Calnegre to PLAYA DE CALNEGRE', async () => {
    const result = await statusFor(
      [
        {
          playa: 'PLAYA DE CALNEGRE',
          municipio: 'LORCA',
          bandera: 'PLAYA CERRADA',
        },
      ],
      'Cala de Calnegre',
      'Lorca',
    )
    expect(result?.flag).toBe('PLAYA CERRADA')
  })

  it('resolves Playa Calnegre to MONTE BLANCO - CALNEGRE', async () => {
    const result = await statusFor(
      [
        {
          playa: 'MONTE BLANCO - CALNEGRE',
          municipio: 'CARTAGENA',
          bandera: 'AMARILLA',
        },
      ],
      'Playa Calnegre',
      'Cartagena',
    )
    expect(result?.flag).toBe('AMARILLA')
  })

  it('resolves La Chapineta to LA AZOHIA (CHAPINETA)', async () => {
    const result = await statusFor(
      [
        {
          playa: 'LA AZOHIA (CHAPINETA)',
          municipio: 'CARTAGENA',
          bandera: 'ROJA',
        },
      ],
      'Playa de La Chapineta',
      'Cartagena',
    )
    expect(result?.flag).toBe('ROJA')
  })

  it('keeps a direct name match ahead of an alias', async () => {
    const result = await statusFor(
      [
        { playa: 'SILLAS DE RIHUETE', municipio: 'MAZARRON', bandera: 'ROJA' },
        { playa: 'EL RIHUETE', municipio: 'MAZARRON', bandera: 'VERDE' },
      ],
      'Playa de El Rihuete (Playa del Rigüete)',
      'Mazarrón',
    )
    expect(result?.flag).toBe('VERDE')
  })

  it('does not take an aliased entry from another municipality', async () => {
    const result = await statusFor(
      [
        {
          playa: 'PLAYA DE CALNEGRE',
          municipio: 'CARTAGENA',
          bandera: 'PLAYA CERRADA',
        },
      ],
      'Cala de Calnegre',
      'Lorca',
    )
    expect(result).toBeNull()
  })

  it('does not give an aliased entry to a neighbouring beach', async () => {
    const result = await statusFor(
      [
        {
          playa: 'SILLAS DE RIHUETE',
          municipio: 'MAZARRON',
          bandera: 'PLAYA CERRADA',
        },
      ],
      'Playa El Gachero',
      'Mazarrón',
    )
    expect(result).toBeNull()
  })

  it('does not match a feed name that only shares a word with an alias', async () => {
    const result = await statusFor(
      [{ playa: 'MONTE BLANCO', municipio: 'CARTAGENA', bandera: 'ROJA' }],
      'Playa Calnegre',
      'Cartagena',
    )
    expect(result).toBeNull()
  })

  it('names only beaches that exist in data/beaches.json under that municipality', async () => {
    const { COPLA_FEED_ALIASES } = await freshModule()
    const municipalities = JSON.parse(
      readFileSync('data/municipalities.json', 'utf8'),
    ) as { name: string }[]
    const beaches = JSON.parse(readFileSync('data/beaches.json', 'utf8')) as {
      name: string
      municipality: number
    }[]
    const known = new Set(
      beaches.map((b) => `${municipalities[b.municipality]!.name}|${b.name}`),
    )

    const aliased = Object.entries(COPLA_FEED_ALIASES).flatMap(
      ([municipality, byBeach]) =>
        Object.keys(byBeach).map((beachName) => `${municipality}|${beachName}`),
    )
    expect(aliased.filter((key) => !known.has(key))).toEqual([])
  })
})

describe('getBatchBeachFlags', () => {
  beforeEach(() => {
    mockFetch.mockReset()
  })

  afterEach(() => {
    vi.resetModules()
  })

  const beaches = [
    { code: 'A', name: 'Calabardina', municipalityName: 'Aguilas' },
    { code: 'B', name: 'Las Higuericas', municipalityName: 'Aguilas' },
    { code: 'C', name: 'Playa Inexistente', municipalityName: 'Aguilas' },
  ]

  it('returns flags for many beaches from one fetch', async () => {
    const xml = buildXml([
      { playa: 'CALABARDINA', municipio: 'AGUILAS', dia: recentDate() },
      {
        playa: 'LAS HIGUERICAS',
        municipio: 'AGUILAS',
        bandera: 'ROJA',
        dia: recentDate(),
      },
    ])
    mockFetch.mockResolvedValueOnce({ ok: true, text: async () => xml })
    const { getBatchBeachFlags } = await freshModule()

    const result = await getBatchBeachFlags(beaches)

    expect(mockFetch).toHaveBeenCalledTimes(1)
    expect(Object.fromEntries(result)).toEqual({ A: 'VERDE', B: 'ROJA' })
  })

  it('keeps closed beaches for the listing cards', async () => {
    const xml = buildXml([
      {
        playa: 'CALABARDINA',
        municipio: 'AGUILAS',
        bandera: 'PLAYA CERRADA',
        dia: recentDate(),
      },
    ])
    mockFetch.mockResolvedValueOnce({ ok: true, text: async () => xml })
    const { getBatchBeachFlags } = await freshModule()

    const result = await getBatchBeachFlags(beaches)

    expect(Object.fromEntries(result)).toEqual({ A: 'PLAYA CERRADA' })
  })

  it('omits stale entries and beaches without a flag', async () => {
    const xml = buildXml([
      { playa: 'CALABARDINA', municipio: 'AGUILAS', dia: staleDate() },
      {
        playa: 'LAS HIGUERICAS',
        municipio: 'AGUILAS',
        bandera: 'SIN BANDERA',
        dia: recentDate(),
      },
    ])
    mockFetch.mockResolvedValueOnce({ ok: true, text: async () => xml })
    const { getBatchBeachFlags } = await freshModule()

    expect((await getBatchBeachFlags(beaches)).size).toBe(0)
  })

  it('returns a fresh segment flag when a sibling segment holds a stale closure', async () => {
    const xml = buildXml([
      { playa: 'PONIENTE I', dia: staleDate(), bandera: 'PLAYA CERRADA' },
      { playa: 'PONIENTE II', dia: recentDate(), bandera: 'ROJA' },
    ])
    mockFetch.mockResolvedValueOnce({ ok: true, text: async () => xml })
    const { getBatchBeachFlags } = await freshModule()

    const result = await getBatchBeachFlags([
      { code: 'x', name: 'Playa de Poniente', municipalityName: 'Águilas' },
    ])

    expect(Object.fromEntries(result)).toEqual({ x: 'ROJA' })
  })

  it.each([
    ['an unparseable', 'aa/bb/cccc'],
    ['a future', dateDaysFromToday(3)],
  ])('omits entries with %s dia', async (_label, dia) => {
    const xml = buildXml([
      { playa: 'CALABARDINA', municipio: 'AGUILAS', bandera: 'ROJA', dia },
    ])
    mockFetch.mockResolvedValueOnce({ ok: true, text: async () => xml })
    const { getBatchBeachFlags } = await freshModule()

    expect((await getBatchBeachFlags(beaches)).size).toBe(0)
  })

  it('flags beaches whose feed name carries a segment suffix', async () => {
    const xml = buildXml([
      {
        playa: 'PONIENTE I',
        municipio: 'AGUILAS',
        bandera: 'VERDE',
        dia: recentDate(),
      },
      {
        playa: 'PONIENTE II',
        municipio: 'AGUILAS',
        bandera: 'ROJA',
        dia: recentDate(),
      },
    ])
    mockFetch.mockResolvedValueOnce({ ok: true, text: async () => xml })
    const { getBatchBeachFlags } = await freshModule()

    const result = await getBatchBeachFlags([
      { code: 'P', name: 'Playa de Poniente', municipalityName: 'Águilas' },
    ])

    expect(Object.fromEntries(result)).toEqual({ P: 'ROJA' })
  })

  it('returns an empty map when the 112 fetch fails', async () => {
    mockFetch.mockRejectedValueOnce(new Error('network error'))
    const { getBatchBeachFlags } = await freshModule()

    expect((await getBatchBeachFlags(beaches)).size).toBe(0)
  })
})

describe('getTodayBeachFlags', () => {
  beforeEach(() => {
    mockFetch.mockReset()
  })

  afterEach(() => {
    vi.resetModules()
  })

  const beaches = [
    { code: 'A', name: 'Calabardina', municipalityName: 'Aguilas' },
    { code: 'B', name: 'Las Higuericas', municipalityName: 'Aguilas' },
  ]
  // 22:30 UTC is already 15/07 in Madrid
  const now = new Date('2026-07-14T22:30:00Z')

  it('keeps flags dated today in Madrid and the newest report time', async () => {
    const xml = buildXml([
      { playa: 'CALABARDINA', dia: '15/07/2026', hora: '9:05' },
      {
        playa: 'LAS HIGUERICAS',
        bandera: 'ROJA',
        dia: '15/07/2026',
        hora: '11:40',
      },
    ])
    mockFetch.mockResolvedValueOnce({ ok: true, text: async () => xml })
    const { getTodayBeachFlags } = await freshModule()

    const { flags, latestTime } = await getTodayBeachFlags(beaches, now)

    expect(flags.get('A')).toBe('VERDE')
    expect(flags.get('B')).toBe('ROJA')
    expect(latestTime).toBe('11:40')
  })

  it('drops yesterday, which getBatchBeachFlags would still accept', async () => {
    const xml = buildXml([{ playa: 'CALABARDINA', dia: '14/07/2026' }])
    mockFetch.mockResolvedValueOnce({ ok: true, text: async () => xml })
    const { getTodayBeachFlags } = await freshModule()

    const { flags, latestTime } = await getTodayBeachFlags(beaches, now)

    expect(flags.size).toBe(0)
    expect(latestTime).toBeUndefined()
  })

  it('ignores SIN BANDERA entries', async () => {
    const xml = buildXml([
      { playa: 'CALABARDINA', dia: '15/07/2026', bandera: 'SIN BANDERA' },
    ])
    mockFetch.mockResolvedValueOnce({ ok: true, text: async () => xml })
    const { getTodayBeachFlags } = await freshModule()

    const { flags, latestTime } = await getTodayBeachFlags(beaches, now)

    expect(flags.size).toBe(0)
    expect(latestTime).toBeUndefined()
  })

  it('returns no flags when the feed fails', async () => {
    mockFetch.mockRejectedValueOnce(new Error('network'))
    const { getTodayBeachFlags } = await freshModule()

    expect((await getTodayBeachFlags(beaches, now)).flags.size).toBe(0)
  })
})

describe('hung 112 feed', () => {
  const beaches = [
    { code: 'A', name: 'Calabardina', municipalityName: 'Aguilas' },
  ]

  // Like the real fetch, it never settles on its own and rejects only on abort
  function hangUntilAborted(_url: string, init?: RequestInit) {
    return new Promise((_resolve, reject) => {
      init?.signal?.addEventListener('abort', () => {
        reject(new Error('aborted'))
      })
    })
  }

  async function settlesWithin<T>(promise: Promise<T>, ms: number) {
    let settled = false
    const tracked = promise.finally(() => {
      settled = true
    })
    await vi.advanceTimersByTimeAsync(ms)
    expect(settled).toBe(true)
    return tracked
  }

  beforeEach(() => {
    vi.useFakeTimers()
    mockFetch.mockReset()
    mockFetch.mockImplementation(hangUntilAborted)
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.resetModules()
  })

  it('passes an abort signal to the COPLA fetch', async () => {
    const { getBatchBeachFlags } = await freshModule()

    await settlesWithin(getBatchBeachFlags(beaches), 10_000)

    expect(mockFetch).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        signal: expect.any(AbortSignal) as AbortSignal,
      }),
    )
  })

  it('getBatchBeachFlags returns an empty map once the fetch times out', async () => {
    const { getBatchBeachFlags } = await freshModule()

    const result = await settlesWithin(getBatchBeachFlags(beaches), 10_000)

    expect(result.size).toBe(0)
  })

  it('getTodayBeachFlags returns no flags once the fetch times out', async () => {
    const { getTodayBeachFlags } = await freshModule()

    const result = await settlesWithin(getTodayBeachFlags(beaches), 10_000)

    expect(result).toEqual({ flags: new Map() })
  })
})
