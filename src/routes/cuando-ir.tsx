import { createFileRoute, Link } from '@tanstack/react-router'

import { PageHero } from '@/components/layout/page-hero'
import { Band } from '@/features/planning/band'
import { Disclosure } from '@/features/planning/disclosure'
import {
  inlineLinkClass,
  inlineLinkOnNightClass,
  pillLinkClass,
} from '@/features/planning/links'
import { MonthTable } from '@/features/planning/month-table'
import { SeasonSummaryBlock } from '@/features/planning/season-summary'
import { YearChart } from '@/features/planning/year-chart'
import { pageLinks, pageUrlMeta } from '@/lib/canonical'
import { climateNormals } from '@/lib/climate-normals'
import { pictureUrl } from '@/lib/images'
import {
  countEasterLifeguardedBeaches,
  countLifeguardedBeachesByMonth,
  lifeguardSeasonSource,
} from '@/lib/lifeguard-season'
import { seaTemperatureNormals } from '@/lib/sea-temperature-normals'
import { buildMonthRows, seasons, summarizeSeason } from '@/lib/when-to-go'

const WHEN_TO_GO_PATH = '/cuando-ir'

const rows = buildMonthRows(
  climateNormals,
  seaTemperatureNormals,
  countLifeguardedBeachesByMonth(),
)
const easterBeaches = countEasterLifeguardedBeaches()
// June to September: the months the page recommends for bathing
const BATHING_MONTHS = [5, 6, 7, 8]

// Hand-written readings of the table; the figures beside them are computed
const verdicts: Record<(typeof seasons)[number]['id'], string> = {
  primavera:
    'Para recorrer la costa: el agua sigue fría y casi no hay socorrismo.',
  verano:
    'La temporada de baño: agua templada, casi sin lluvia y más playas vigiladas.',
  otono:
    'Septiembre conserva agua de verano; en octubre el socorrismo casi desaparece y vuelven las lluvias.',
  invierno: 'Para pasear, no para bañarse: agua en su mínimo y sin socorrismo.',
}

const description = `Cuándo ir a las playas de la Región de Murcia: temperatura del aire y del mar, días de lluvia, horas de sol y playas con socorrista, mes a mes.`

export const Route = createFileRoute('/cuando-ir')({
  head: ({ match }) => ({
    meta: [
      {
        title: 'Cuándo ir a las playas de Murcia, mes a mes - Playas de Murcia',
      },
      { name: 'description', content: description },
      ...pageUrlMeta(WHEN_TO_GO_PATH, match.context.i18n.locale),
    ],
    links: pageLinks(WHEN_TO_GO_PATH, match.context.i18n.locale),
  }),
  component: WhenToGoPage,
})

function WhenToGoPage() {
  const { period, stations } = climateNormals

  return (
    <main className="min-h-screen bg-sand-50">
      <PageHero
        backgroundAlt="Bañistas en Cala Flores, Cabo de Palos"
        backgroundImage={pictureUrl('hero-cuando-ir.jpg')}
        breadcrumb={[{ label: 'Inicio', href: '/' }, { label: 'Cuándo ir' }]}
        optimizedName="hero-cuando-ir"
      >
        <h1 className="mb-4 text-3xl font-normal tracking-tight text-white sm:text-5xl">
          Cuándo ir a las playas de Murcia
        </h1>
        <p className="max-w-xl text-lg text-ocean-100 sm:text-xl">
          Para bañarse, de junio a septiembre. Para pasear, primavera y otoño.
        </p>
      </PageHero>

      <Band
        labelledBy="el-ano"
        lead={
          <>
            En teal oscuro, los meses de baño. Medias de {period.from} a{' '}
            {period.to}, no una previsión.
          </>
        }
        title="El año de un vistazo"
      >
        <YearChart
          bathingMonths={BATHING_MONTHS}
          rows={rows}
          stations={stations}
        />
        <Disclosure className="mt-8" summary="Ver la tabla completa">
          <MonthTable rows={rows} stations={stations} />
          <p className="mt-3 max-w-3xl text-xs text-gray-600">
            Temperatura del aire: media de las máximas y de las mínimas diarias.
            Días de lluvia: días con 1 mm o más. Playas con socorrista: las que
            tienen servicio al menos un día del mes según el{' '}
            {lifeguardSeasonSource.label}; aparte, {easterBeaches} playas lo
            tienen en Semana Santa. Las fechas se publican cada verano y pueden
            cambiar.
          </p>
        </Disclosure>
      </Band>

      <Band labelledBy="por-estaciones" title="Por estaciones" tone="wet">
        <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {seasons.map((season) => (
            <SeasonSummaryBlock
              key={season.id}
              summary={summarizeSeason(season, rows)}
              verdict={verdicts[season.id]}
            />
          ))}
        </div>
      </Band>

      <Band
        labelledBy="mar-menor-meses"
        lead={
          <>
            El satélite no mide la laguna y su estado cambia de un año a otro.
            Antes de reservar, lee el{' '}
            <Link
              className={inlineLinkOnNightClass}
              hash="informe-mar-menor"
              params={{ slug: 'mar-menor' }}
              to="/colecciones/$slug"
            >
              último informe científico sobre la laguna
            </Link>
            .
          </>
        }
        title="El Mar Menor va aparte"
        tone="night"
      />

      <Band labelledBy="siguiente-cuando-ir" title="Ahora, elige zona">
        <div className="flex flex-wrap gap-3">
          <Link className={pillLinkClass} to="/donde-alojarse">
            Dónde alojarse
          </Link>
          <Link className={pillLinkClass} to="/explorar">
            Ver todas las playas
          </Link>
        </div>
        <Disclosure className="mt-8" summary="Fuentes">
          <ul className="max-w-3xl space-y-1 text-sm text-gray-700">
            <li>
              Aire, lluvia y sol:{' '}
              <a
                className={inlineLinkClass}
                href={climateNormals.sourceUrl}
                rel="noopener noreferrer"
                target="_blank"
              >
                {climateNormals.source}
              </a>{' '}
              {period.from}–{period.to}, estaciones de{' '}
              {stations.map((station) => station.name).join(' y ')}.{' '}
              {climateNormals.attribution}.
            </li>
            <li>
              Agua: elaboración propia con datos de{' '}
              <a
                className={inlineLinkClass}
                href={seaTemperatureNormals.sourceUrl}
                rel="noopener noreferrer"
                target="_blank"
              >
                {seaTemperatureNormals.source}
              </a>
              , {seaTemperatureNormals.period.from}–
              {seaTemperatureNormals.period.to}.
            </li>
            <li>
              Socorrismo:{' '}
              <a
                className={inlineLinkClass}
                href={lifeguardSeasonSource.url}
                rel="noopener noreferrer"
                target="_blank"
              >
                {lifeguardSeasonSource.label}
              </a>
              .
            </li>
          </ul>
        </Disclosure>
      </Band>
    </main>
  )
}
