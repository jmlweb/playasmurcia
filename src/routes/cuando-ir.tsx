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
import { useLocale, useMessages } from '@/i18n/locale-context'
import { layoutMessages } from '@/i18n/messages/layout'
import { planningMessages } from '@/i18n/messages/planning'
import { pageLinks, pageUrlMeta } from '@/lib/canonical'
import { climateNormals } from '@/lib/climate-normals'
import { pictureUrl } from '@/lib/images'
import {
  countEasterLifeguardedBeaches,
  countLifeguardedBeachesByMonth,
  getLifeguardSeasonSource,
} from '@/lib/lifeguard-season'
import { seaTemperatureNormals } from '@/lib/sea-temperature-normals'
import { buildMonthRows, getSeasons, summarizeSeason } from '@/lib/when-to-go'

const WHEN_TO_GO_PATH = '/cuando-ir'

const rows = buildMonthRows(
  climateNormals,
  seaTemperatureNormals,
  countLifeguardedBeachesByMonth(),
)
const easterBeaches = countEasterLifeguardedBeaches()
// June to September: the months the page recommends for bathing
const BATHING_MONTHS = [5, 6, 7, 8]

export const Route = createFileRoute('/cuando-ir')({
  head: ({ match }) => {
    const { locale } = match.context.i18n
    const { documentTitle, description } = planningMessages[locale].whenToGo
    return {
      meta: [
        { title: documentTitle },
        { name: 'description', content: description },
        ...pageUrlMeta(WHEN_TO_GO_PATH, locale),
      ],
      links: pageLinks(WHEN_TO_GO_PATH, locale),
    }
  },
  component: WhenToGoPage,
})

function WhenToGoPage() {
  const { period, stations } = climateNormals
  const locale = useLocale()
  const lifeguardSeasonSource = getLifeguardSeasonSource(locale)
  const { nav } = useMessages(layoutMessages)
  const {
    whenToGo: text,
    home,
    seeAllBeaches,
    sources,
    and,
  } = useMessages(planningMessages)

  return (
    <main className="min-h-screen bg-sand-50">
      <PageHero
        backgroundAlt={text.heroAlt}
        backgroundImage={pictureUrl('hero-cuando-ir.jpg')}
        breadcrumb={[{ label: home, href: '/' }, { label: nav.whenToGo }]}
        optimizedName="hero-cuando-ir"
      >
        <h1 className="mb-4 text-3xl font-normal tracking-tight text-white sm:text-5xl">
          {text.heading}
        </h1>
        <p className="max-w-4xl text-lg text-pretty text-ocean-100 sm:text-xl">
          {text.heroLead}
        </p>
      </PageHero>

      <Band
        labelledBy="el-ano"
        lead={text.yearLead(period.from, period.to)}
        title={text.yearTitle}
      >
        <YearChart
          bathingMonths={BATHING_MONTHS}
          rows={rows}
          stations={stations}
        />
        <Disclosure className="mt-8" summary={text.fullTable}>
          <MonthTable rows={rows} stations={stations} />
          <p className="mt-3 max-w-3xl text-xs text-gray-600">
            {text.tableNote(lifeguardSeasonSource.label, easterBeaches)}
          </p>
        </Disclosure>
      </Band>

      <Band labelledBy="por-estaciones" title={text.seasonsTitle} tone="wet">
        <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {getSeasons(locale).map((season) => (
            <SeasonSummaryBlock
              key={season.id}
              summary={summarizeSeason(season, rows)}
              verdict={text.verdicts[season.id]}
            />
          ))}
        </div>
      </Band>

      <Band
        labelledBy="mar-menor-meses"
        lead={
          <>
            {text.marMenorLead}{' '}
            <Link
              className={inlineLinkOnNightClass}
              hash="informe-mar-menor"
              params={{ slug: 'mar-menor' }}
              to="/colecciones/$slug"
            >
              {text.marMenorLink}
            </Link>
            .
          </>
        }
        title={text.marMenorTitle}
        tone="night"
      />

      <Band labelledBy="siguiente-cuando-ir" title={text.nextTitle}>
        <div className="flex flex-wrap gap-3">
          <Link className={pillLinkClass} to="/donde-alojarse">
            {nav.whereToStay}
          </Link>
          <Link className={pillLinkClass} to="/explorar">
            {seeAllBeaches}
          </Link>
        </div>
        <Disclosure className="mt-8" summary={sources}>
          <ul className="max-w-3xl space-y-1 text-sm text-gray-700">
            <li>
              {text.sourceAir}{' '}
              <a
                className={inlineLinkClass}
                href={climateNormals.sourceUrl}
                rel="noopener noreferrer"
                target="_blank"
              >
                {climateNormals.source}
              </a>{' '}
              {text.sourceAirDetail(
                period.from,
                period.to,
                stations.map((station) => station.name).join(` ${and} `),
                climateNormals.attribution,
              )}
            </li>
            <li>
              {text.sourceWater}{' '}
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
              {text.sourceLifeguards}{' '}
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
