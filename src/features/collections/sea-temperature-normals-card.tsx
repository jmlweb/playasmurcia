import type { SeaTemperatureNormals } from '@/lib/sea-temperature-normals'

import {
  formatMonthName,
  formatSeaTemperature,
} from '@/lib/sea-temperature-normals'

type SeaTemperatureNormalsCardProps = {
  normals: SeaTemperatureNormals
}

/** What the water is usually like each month: a long-term mean, not today's reading. */
export function SeaTemperatureNormalsCard({
  normals,
}: SeaTemperatureNormalsCardProps) {
  return (
    <section
      aria-labelledby="temperatura-del-mar"
      className="border-t border-gray-200 pt-12"
    >
      <h2
        className="mb-2 text-2xl font-normal tracking-tight text-gray-900"
        id="temperatura-del-mar"
      >
        Temperatura del mar por meses
      </h2>
      <p className="mb-6 max-w-3xl text-sm text-gray-600">
        Media de {normals.period.from} a {normals.period.to} en la superficie
        del Mediterráneo frente a la costa de la Región de Murcia, medida por
        satélite.
      </p>
      <dl className="grid grid-cols-3 gap-x-6 gap-y-4 sm:grid-cols-4 lg:grid-cols-6">
        {normals.months.map((celsius, monthIndex) => (
          <div
            key={formatMonthName(monthIndex)}
            className="border-t border-gray-200 pt-2"
          >
            <dt className="text-sm text-gray-600 capitalize">
              {formatMonthName(monthIndex)}
            </dt>
            <dd className="mt-0.5 font-medium text-gray-900 tabular-nums">
              {formatSeaTemperature(celsius)}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 max-w-3xl text-xs text-gray-600">
        No es la temperatura de hoy ni incluye el Mar Menor. Junto a la orilla y
        en calas resguardadas el agua puede estar más caliente en verano.
        Elaboración propia con datos de{' '}
        <a
          className="underline decoration-gray-400 underline-offset-2 hover:text-ocean-700 focus-visible:ring-2 focus-visible:ring-ocean-500 focus-visible:outline-none"
          href={normals.sourceUrl}
          rel="noopener noreferrer"
          target="_blank"
        >
          {normals.source}
        </a>
        .
      </p>
    </section>
  )
}
