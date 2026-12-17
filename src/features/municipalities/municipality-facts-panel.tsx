import { useLocale } from '@/i18n/locale-context'
import { municipalityMessages } from '@/i18n/messages/municipalities'
import {
  fiestaLevelMessages,
  formatEurPerM2,
  formatEuros,
  formatFactDate,
  formatPercent,
  formatPopulation,
  getFactSources,
  getMunicipalityFacts,
  summerHealthPeriod,
} from '@/lib/municipality-facts'

type MunicipalityFactsPanelProps = {
  name: string
  ineCode: string
}

const linkClass =
  'underline decoration-gray-400 underline-offset-2 hover:text-ocean-700 focus-visible:ring-2 focus-visible:ring-ocean-500 focus-visible:outline-none'

export function MunicipalityFactsPanel({
  name,
  ineCode,
}: MunicipalityFactsPanelProps) {
  const locale = useLocale()
  const messages = municipalityMessages[locale].facts
  const factSources = getFactSources(locale)
  const {
    population,
    appraisedValue,
    income,
    touristHousing,
    touristOffices,
    summerHealth,
    fiestas,
  } = getMunicipalityFacts(ineCode, locale)
  if (
    !population &&
    !appraisedValue &&
    !income &&
    !touristHousing &&
    touristOffices.length === 0 &&
    summerHealth.length === 0 &&
    fiestas.length === 0
  ) {
    return null
  }

  return (
    <section
      aria-labelledby="datos-municipio"
      className="mb-10 border-t border-gray-200 pt-12"
    >
      <h2
        className="mb-6 text-2xl font-normal tracking-tight text-gray-900"
        id="datos-municipio"
      >
        {messages.heading(name)}
      </h2>
      <dl className="grid gap-5 sm:grid-cols-2">
        {population && (
          <div>
            <dt className="text-sm text-gray-600">
              {messages.population(population.year)}
            </dt>
            <dd className="text-2xl font-semibold text-gray-900">
              {messages.inhabitants(formatPopulation(population.value, locale))}
            </dd>
            <dd className="mt-1 text-xs text-gray-600">
              {messages.source}
              <a
                className={linkClass}
                href={factSources.population.url}
                rel="noopener noreferrer"
                target="_blank"
              >
                {messages.populationSource}
              </a>
            </dd>
          </div>
        )}
        {appraisedValue && (
          <div>
            <dt className="text-sm text-gray-600">
              {messages.appraisedValue(appraisedValue.quarter)}
            </dt>
            <dd className="text-2xl font-semibold text-gray-900">
              {formatEurPerM2(appraisedValue.eurPerM2, locale)}
            </dd>
            <dd className="mt-1 text-xs text-gray-600">
              {messages.appraisedNote(
                formatEurPerM2(factSources.regionalAppraisedValue, locale),
              )}
              <a
                className={linkClass}
                href={factSources.appraisedValue.url}
                rel="noopener noreferrer"
                target="_blank"
              >
                {messages.appraisedSource}
              </a>
            </dd>
          </div>
        )}
        {income && (
          <div>
            <dt className="text-sm text-gray-600">
              {messages.income(income.year)}
            </dt>
            <dd className="text-2xl font-semibold text-gray-900">
              {formatEuros(income.eurPerPerson, locale)}
            </dd>
            <dd className="mt-1 text-xs text-gray-600">
              {messages.incomeNote(
                formatEuros(factSources.income.nationalAverage, locale),
              )}
              <a
                className={linkClass}
                href={factSources.income.url}
                rel="noopener noreferrer"
                target="_blank"
              >
                {messages.incomeSource}
              </a>
              . {factSources.income.note}
            </dd>
          </div>
        )}
        {touristHousing && (
          <div>
            <dt className="text-sm text-gray-600">
              {messages.touristHousing(touristHousing.period)}
            </dt>
            <dd className="text-2xl font-semibold text-gray-900">
              {messages.homes(formatPopulation(touristHousing.homes, locale))}
            </dd>
            <dd className="mt-1 text-xs text-gray-600">
              {messages.housingNote(
                formatPopulation(touristHousing.beds, locale),
                formatPercent(touristHousing.sharePercent, locale),
                formatPercent(
                  factSources.touristHousing.nationalSharePercent,
                  locale,
                ),
              )}
              <a
                className={linkClass}
                href={factSources.touristHousing.url}
                rel="noopener noreferrer"
                target="_blank"
              >
                {messages.housingSource}
              </a>
              . {factSources.touristHousing.releaseFrequency}.
            </dd>
          </div>
        )}
      </dl>
      {touristOffices.length > 0 && (
        <div className="mt-6">
          <h3 className="mb-2 text-base font-medium text-gray-900">
            {messages.touristOffices(touristOffices.length)}
          </h3>
          <ul className="space-y-2 text-sm text-gray-700">
            {touristOffices.map((office) => (
              <li key={office.name}>
                <a
                  className={`font-medium ${linkClass}`}
                  href={office.url}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  {office.name}
                </a>
                <span className="block">
                  {office.address} · Tel. {office.phone}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-gray-600">
            {messages.officesVerified(factSources.touristOfficesVerifiedOn)}
          </p>
        </div>
      )}
      {fiestas.length > 0 && (
        <div className="mt-6">
          <h3 className="mb-2 text-base font-medium text-gray-900">
            {messages.fiestasHeading}
          </h3>
          <ul className="space-y-2 text-sm text-gray-700">
            {fiestas.map((fiesta) => (
              <li key={fiesta.name}>
                <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="font-medium text-gray-900">
                    {fiesta.name}
                  </span>
                  <span className="rounded-full border border-ocean-200 bg-ocean-50 px-2 py-0.5 text-xs font-medium text-ocean-800">
                    {fiestaLevelMessages[locale][fiesta.level]}
                  </span>
                </span>
                <span className="block text-xs text-gray-600">
                  {messages.declaration}
                  <a
                    className={linkClass}
                    href={fiesta.referenceUrl}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    {fiesta.reference}
                  </a>
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-gray-600">
            {messages.source}
            <a
              className={linkClass}
              href={factSources.fiestas.url}
              rel="noopener noreferrer"
              target="_blank"
            >
              {factSources.fiestas.label}
            </a>{' '}
            {messages.fiestasUpdated(factSources.fiestas.updated)}
          </p>
        </div>
      )}
      {summerHealth.length > 0 && (
        <div className="mt-6">
          <h3 className="mb-2 text-base font-medium text-gray-900">
            {messages.summerHealthHeading(factSources.summerHealth.season)}
          </h3>
          <ul className="space-y-2 text-sm text-gray-700">
            {summerHealth.map((point) => {
              const period = summerHealthPeriod(point, locale)
              return (
                <li key={point.name}>
                  <span className="font-medium text-gray-900">
                    {point.name}
                  </span>
                  <span className="block">
                    {point.detail}
                    {period && ` ${period}.`}
                  </span>
                </li>
              )
            })}
          </ul>
          <p className="mt-2 text-xs text-gray-600">
            {messages.summerHealthNote(
              factSources.summerHealth.season,
              formatFactDate(factSources.summerHealth.planEndsOn, locale),
            )}
            <a
              className={linkClass}
              href={factSources.summerHealth.url}
              rel="noopener noreferrer"
              target="_blank"
            >
              {factSources.summerHealth.label}
            </a>
            .
          </p>
        </div>
      )}
    </section>
  )
}
