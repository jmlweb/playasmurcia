/**
 * Reads the Renfe Cercanías GTFS and prints, for Cercanías Cartagena line 1
 * (Cartagena–Los Nietos), the stations, the journey time and the trains per
 * direction by day type, plus the straight-line distance from each beach in
 * data/train-access.json to its nearest Mar Menor station. Copy the figures
 * into data/train-access.json by hand: the site states frequency only from
 * this output.
 *
 * Run when Renfe changes the timetable (the feed covers about a month):
 *   curl -L -o /tmp/cer.zip https://ssl.renfe.com/ftransit/Fichero_CER_FOMENTO/fomento_transit.zip
 *   unzip -o /tmp/cer.zip -d /tmp/cer
 *   pnpm tsx scripts/cercanias-cartagena-timetable.ts /tmp/cer
 */
import { createReadStream, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { createInterface } from 'node:readline'

const ROOT = join(import.meta.dirname, '..')
const ROUTE_OUTBOUND = '45T0001C1'
const ROUTE_INBOUND = '45T0002C1'
const MAR_MENOR_STATIONS = [
  'Nietos Viejos',
  'Los Nietos Pescadería',
  'Los Nietos',
]
const DAYS = [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
] as const

type Row = Record<string, string>
type StopTime = {
  stopId: string
  sequence: number
  arrival: string
  departure: string
}

class MissingGtfsDirError extends Error {
  constructor() {
    super(
      'Usage: pnpm tsx scripts/cercanias-cartagena-timetable.ts <unzipped GTFS dir>',
    )
    this.name = 'MissingGtfsDirError'
  }
}

// The feed pads every field with spaces
const splitLine = (line: string): string[] =>
  line.split(',').map((field) => field.trim())

function readTable(path: string): Row[] {
  const [header = '', ...lines] = readFileSync(path, 'utf-8')
    .replace(/^﻿/, '')
    .split(/\r?\n/)
    .filter((line) => line.trim() !== '')
  const columns = splitLine(header)
  return lines.map((line) => {
    const fields = splitLine(line)
    return Object.fromEntries(
      columns.map((column, i) => [column, fields[i] ?? '']),
    )
  })
}

// stop_times.txt is over 250 MB, so it is streamed and filtered by trip
async function readStopTimes(
  path: string,
  tripIds: Set<string>,
): Promise<Map<string, StopTime[]>> {
  const byTrip = new Map<string, StopTime[]>()
  let columns: string[] | undefined
  for await (const line of createInterface({ input: createReadStream(path) })) {
    const fields = splitLine(line.replace(/^﻿/, ''))
    if (!columns) {
      columns = fields
      continue
    }
    const row = Object.fromEntries(
      columns.map((column, i) => [column, fields[i] ?? '']),
    )
    if (!tripIds.has(row.trip_id!)) continue
    byTrip.set(row.trip_id!, [
      ...(byTrip.get(row.trip_id!) ?? []),
      {
        stopId: row.stop_id!,
        sequence: Number(row.stop_sequence),
        arrival: row.arrival_time!,
        departure: row.departure_time!,
      },
    ])
  }
  return new Map(
    [...byTrip].map(([tripId, stops]) => [
      tripId,
      [...stops].sort((a, b) => a.sequence - b.sequence),
    ]),
  )
}

const toMinutes = (time: string): number => {
  const [hours = '0', minutes = '0'] = time.split(':')
  return Number(hours) * 60 + Number(minutes)
}

const parseDate = (yyyymmdd: string): Date =>
  new Date(
    Date.UTC(
      Number(yyyymmdd.slice(0, 4)),
      Number(yyyymmdd.slice(4, 6)) - 1,
      Number(yyyymmdd.slice(6, 8)),
    ),
  )

function haversineMeters(
  [lat1, lon1]: number[],
  [lat2, lon2]: number[],
): number {
  const rad = (deg: number) => (deg * Math.PI) / 180
  const a =
    Math.sin(rad(lat2! - lat1!) / 2) ** 2 +
    Math.cos(rad(lat1!)) *
      Math.cos(rad(lat2!)) *
      Math.sin(rad(lon2! - lon1!) / 2) ** 2
  return 2 * 6_371_000 * Math.asin(Math.sqrt(a))
}

async function main() {
  const dir = process.argv[2]
  if (!dir) throw new MissingGtfsDirError()

  const trips = new Map(
    readTable(join(dir, 'trips.txt'))
      .filter(
        ({ route_id }) =>
          route_id === ROUTE_OUTBOUND || route_id === ROUTE_INBOUND,
      )
      .map((trip) => [trip.trip_id!, trip]),
  )
  const calendar = new Map(
    readTable(join(dir, 'calendar.txt')).map((service) => [
      service.service_id,
      service,
    ]),
  )
  const stops = new Map(
    readTable(join(dir, 'stops.txt')).map((stop) => [stop.stop_id, stop]),
  )
  const stopTimes = await readStopTimes(
    join(dir, 'stop_times.txt'),
    new Set(trips.keys()),
  )

  const outbound = [...stopTimes].filter(
    ([tripId]) => trips.get(tripId)?.route_id === ROUTE_OUTBOUND,
  )
  const [, longest = []] =
    [...outbound].sort(([, a], [, b]) => b.length - a.length)[0] ?? []
  console.log(`Stations (${String(longest.length)}):`)
  longest.forEach(({ stopId }) =>
    console.log(`  ${stops.get(stopId)?.stop_name ?? stopId}`),
  )

  const durations = new Set(
    outbound.map(
      ([, times]) =>
        toMinutes(times.at(-1)?.arrival ?? '') -
        toMinutes(times[0]?.departure ?? ''),
    ),
  )
  console.log(`Journey minutes: ${[...durations].join(', ')}`)

  // Departures per calendar date and direction
  const perDate = new Map<string, { out: string[]; in: string[] }>()
  for (const [tripId, times] of stopTimes) {
    const trip = trips.get(tripId)
    const service = trip && calendar.get(trip.service_id)
    if (!trip || !service) continue
    const end = parseDate(service.end_date!)
    for (
      let day = parseDate(service.start_date!);
      day <= end;
      day = new Date(day.getTime() + 86_400_000)
    ) {
      if (service[DAYS[day.getUTCDay()] ?? 'monday'] !== '1') continue
      const key = day.toISOString().slice(0, 10)
      const entry = perDate.get(key) ?? { out: [], in: [] }
      entry[trip.route_id === ROUTE_OUTBOUND ? 'out' : 'in'].push(
        times[0]?.departure ?? '',
      )
      perDate.set(key, entry)
    }
  }
  const dates = [...perDate.keys()].sort()
  console.log(`Timetable covers ${dates[0] ?? '?'} to ${dates.at(-1) ?? '?'}`)
  for (const date of dates) {
    const entry = perDate.get(date)
    if (!entry) continue
    const out = [...entry.out].sort()
    const back = [...entry.in].sort()
    console.log(
      `${date} ${DAYS[new Date(`${date}T00:00:00Z`).getUTCDay()] ?? ''}: ` +
        `${String(out.length)} from Cartagena (${out[0] ?? ''}-${out.at(-1) ?? ''}), ` +
        `${String(back.length)} from Los Nietos (${back[0] ?? ''}-${back.at(-1) ?? ''})`,
    )
  }

  const beaches: { code: string; name: string; coordinates: number[] }[] =
    JSON.parse(readFileSync(join(ROOT, 'data/beaches.json'), 'utf-8'))
  const trainAccess: { beaches: Record<string, unknown> } = JSON.parse(
    readFileSync(join(ROOT, 'data/train-access.json'), 'utf-8'),
  )
  const stations = [...stops.values()].filter(({ stop_name }) =>
    MAR_MENOR_STATIONS.includes(stop_name!),
  )
  console.log('Beach to nearest Mar Menor station (straight line):')
  for (const code of Object.keys(trainAccess.beaches)) {
    const beach = beaches.find((candidate) => candidate.code === code)
    if (!beach) continue
    const [nearest] = stations
      .map((station) => ({
        name: station.stop_name,
        meters: haversineMeters(beach.coordinates, [
          Number(station.stop_lat),
          Number(station.stop_lon),
        ]),
      }))
      .sort((a, b) => a.meters - b.meters)
    console.log(
      `  ${code} ${beach.name}: ${nearest?.name ?? '?'}, ${String(Math.round(nearest?.meters ?? 0))} m`,
    )
  }
}

main().catch((error: unknown) => {
  console.error(error)
  process.exit(1)
})
