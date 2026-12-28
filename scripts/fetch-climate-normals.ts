/**
 * Writes data/climate-normals.json: AEMET's monthly climate normals for the
 * coastal stations of the Región de Murcia that have them. The reference
 * period is read from the dataset's own metadata, never assumed.
 *
 * Needs AEMET_API_KEY in .env. Normals for a fixed period do not change, so
 * rerun only when AEMET publishes a new reference period:
 *   pnpm tsx scripts/fetch-climate-normals.ts
 */
import 'dotenv/config'
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'

const ROOT = join(import.meta.dirname, '..')
const OUTPUT = join(ROOT, 'data', 'climate-normals.json')
const AEMET_BASE_URL = 'https://opendata.aemet.es/opendata/api'

// The only coastal stations with normals: Águilas (7002Y) has too few years
// on record and comes back empty
const STATIONS = [
  { id: '7031', name: 'San Javier Aeropuerto', area: 'Mar Menor' },
  { id: '7012C', name: 'Cartagena', area: 'Costa de Cartagena' },
]

type Envelope = { estado: number; datos?: string; metadatos?: string }
type NormalsRow = Record<string, string>

class AemetError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'AemetError'
  }
}

const apiKey = process.env.AEMET_API_KEY
if (!apiKey) throw new AemetError('AEMET_API_KEY is not set')

const getJson = async <T>(url: string, headers?: HeadersInit): Promise<T> => {
  const response = await fetch(url, { headers })
  if (!response.ok) {
    throw new AemetError(`${String(response.status)} from ${url.split('?')[0]}`)
  }
  // The data files are ISO-8859-15, whatever the response header says
  const text = new TextDecoder('iso-8859-15').decode(
    await response.arrayBuffer(),
  )
  return JSON.parse(text) as T
}

const fetchStation = async (id: string) => {
  const envelope = await getJson<Envelope>(
    `${AEMET_BASE_URL}/valores/climatologicos/normales/estacion/${id}`,
    { api_key: apiKey },
  )
  if (envelope.estado !== 200 || !envelope.datos || !envelope.metadatos) {
    throw new AemetError(`Station ${id}: estado ${String(envelope.estado)}`)
  }
  const [rows, metadata] = await Promise.all([
    getJson<NormalsRow[]>(envelope.datos),
    getJson<{ descripcion: string }>(envelope.metadatos),
  ])
  return { rows, description: metadata.descripcion }
}

const readPeriod = (description: string) => {
  const match = /(\d{4})-(\d{4})/.exec(description)
  if (!match) {
    throw new AemetError(`No reference period in "${description}"`)
  }
  return { from: Number(match[1]), to: Number(match[2]) }
}

// An empty string means AEMET has too few years for that variable
const value = (row: NormalsRow, field: string): number | null =>
  row[field] ? Number(row[field]) : null

const monthly = (rows: NormalsRow[], field: string): (number | null)[] =>
  Array.from({ length: 12 }, (_, index) => {
    const month = String(index + 1).padStart(2, '0')
    const row = rows.find((candidate) => candidate.mes === month)
    return row ? value(row, field) : null
  })

const required = (
  station: string,
  field: string,
  values: (number | null)[],
): number[] =>
  values.map((entry) => {
    if (entry === null) {
      throw new AemetError(`Station ${station} has no ${field} normals`)
    }
    return entry
  })

const optional = (values: (number | null)[]): number[] | null =>
  values.every((entry) => entry !== null) ? values : null

const results = []
for (const station of STATIONS) {
  // One at a time: the API answers 429 to bursts
  results.push({ station, ...(await fetchStation(station.id)) })
}

const periods = results.map(({ description }) => readPeriod(description))
const period = periods[0]!
if (periods.some((p) => p.from !== period.from || p.to !== period.to)) {
  throw new AemetError('Stations report different reference periods')
}

const output = {
  source: 'AEMET, valores climatológicos normales',
  sourceUrl:
    'https://www.aemet.es/es/serviciosclimaticos/datosclimatologicos/valoresclimatologicos',
  attribution: '© AEMET',
  period,
  fetchedOn: new Date().toISOString().slice(0, 10),
  stations: results.map(({ station, rows }) => ({
    ...station,
    // Mean of the daily maximum and minimum temperature, °C
    maxTemperature: required(
      station.id,
      'tm_max_md',
      monthly(rows, 'tm_max_md'),
    ),
    minTemperature: required(
      station.id,
      'tm_min_md',
      monthly(rows, 'tm_min_md'),
    ),
    // Mean number of days with 1 mm of precipitation or more
    rainDays: required(station.id, 'np_010_md', monthly(rows, 'np_010_md')),
    // Mean daily hours of sunshine; null when the station does not record it
    sunHours: optional(monthly(rows, 'inso_md')),
  })),
}

writeFileSync(OUTPUT, `${JSON.stringify(output, null, 2)}\n`)
console.log(`Wrote ${OUTPUT} (${String(period.from)}-${String(period.to)})`)
