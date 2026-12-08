import {
  factSources,
  fiestaLevelLabels,
  formatEurPerM2,
  formatEuros,
  formatFactDate,
  formatPercent,
  formatPopulation,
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
  const {
    population,
    appraisedValue,
    income,
    touristHousing,
    touristOffices,
    summerHealth,
    fiestas,
  } = getMunicipalityFacts(ineCode)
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
      className="mb-10 rounded-2xl border border-sand-200 bg-white p-5 sm:p-6"
    >
      <h2
        className="mb-4 text-xl font-normal text-gray-900"
        id="datos-municipio"
      >
        Datos de {name}
      </h2>
      <dl className="grid gap-5 sm:grid-cols-2">
        {population && (
          <div>
            <dt className="text-sm text-gray-600">
              Población ({population.year})
            </dt>
            <dd className="text-2xl font-semibold text-gray-900">
              {formatPopulation(population.value)} habitantes
            </dd>
            <dd className="mt-1 text-xs text-gray-600">
              Fuente:{' '}
              <a
                className={linkClass}
                href={factSources.population.url}
                rel="noopener noreferrer"
                target="_blank"
              >
                INE, cifras oficiales a 1 de enero
              </a>
            </dd>
          </div>
        )}
        {appraisedValue && (
          <div>
            <dt className="text-sm text-gray-600">
              Valor tasado medio de la vivienda libre ({appraisedValue.quarter})
            </dt>
            <dd className="text-2xl font-semibold text-gray-900">
              {formatEurPerM2(appraisedValue.eurPerM2)}
            </dd>
            <dd className="mt-1 text-xs text-gray-600">
              Media de todo el municipio, no es un precio de venta ni una
              mediana. Media regional:{' '}
              {formatEurPerM2(factSources.regionalAppraisedValue)}. Fuente:{' '}
              <a
                className={linkClass}
                href={factSources.appraisedValue.url}
                rel="noopener noreferrer"
                target="_blank"
              >
                Ministerio de Transportes y Movilidad Sostenible, vía CREM
              </a>
            </dd>
          </div>
        )}
        {income && (
          <div>
            <dt className="text-sm text-gray-600">
              Renta neta media por persona ({income.year})
            </dt>
            <dd className="text-2xl font-semibold text-gray-900">
              {formatEuros(income.eurPerPerson)}
            </dd>
            <dd className="mt-1 text-xs text-gray-600">
              Media nacional: {formatEuros(factSources.income.nationalAverage)}.
              Fuente:{' '}
              <a
                className={linkClass}
                href={factSources.income.url}
                rel="noopener noreferrer"
                target="_blank"
              >
                INE, Atlas de Distribución de Renta de los Hogares
              </a>
              . {factSources.income.note}
            </dd>
          </div>
        )}
        {touristHousing && (
          <div>
            <dt className="text-sm text-gray-600">
              Viviendas turísticas ({touristHousing.period})
            </dt>
            <dd className="text-2xl font-semibold text-gray-900">
              {formatPopulation(touristHousing.homes)} viviendas
            </dd>
            <dd className="mt-1 text-xs text-gray-600">
              {formatPopulation(touristHousing.beds)} plazas, el{' '}
              {formatPercent(touristHousing.sharePercent)} del parque de
              viviendas (media nacional:{' '}
              {formatPercent(factSources.touristHousing.nationalSharePercent)}).
              Fuente:{' '}
              <a
                className={linkClass}
                href={factSources.touristHousing.url}
                rel="noopener noreferrer"
                target="_blank"
              >
                INE, estadística experimental de viviendas turísticas
              </a>
              . {factSources.touristHousing.releaseFrequency}.
            </dd>
          </div>
        )}
      </dl>
      {touristOffices.length > 0 && (
        <div className="mt-6">
          <h3 className="mb-2 text-base font-medium text-gray-900">
            {touristOffices.length === 1
              ? 'Oficina de turismo'
              : 'Oficinas de turismo'}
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
            Datos comprobados en la web oficial del ayuntamiento el{' '}
            {factSources.touristOfficesVerifiedOn}.
          </p>
        </div>
      )}
      {fiestas.length > 0 && (
        <div className="mt-6">
          <h3 className="mb-2 text-base font-medium text-gray-900">
            Fiestas de interés turístico
          </h3>
          <ul className="space-y-2 text-sm text-gray-700">
            {fiestas.map((fiesta) => (
              <li key={fiesta.name}>
                <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="font-medium text-gray-900">
                    {fiesta.name}
                  </span>
                  <span className="rounded-full border border-ocean-200 bg-ocean-50 px-2 py-0.5 text-xs font-medium text-ocean-800">
                    {fiestaLevelLabels[fiesta.level]}
                  </span>
                </span>
                <span className="block text-xs text-gray-600">
                  Declaración:{' '}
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
            Fuente:{' '}
            <a
              className={linkClass}
              href={factSources.fiestas.url}
              rel="noopener noreferrer"
              target="_blank"
            >
              {factSources.fiestas.label}
            </a>{' '}
            (actualizadas en {factSources.fiestas.updated}).
          </p>
        </div>
      )}
      {summerHealth.length > 0 && (
        <div className="mt-6">
          <h3 className="mb-2 text-base font-medium text-gray-900">
            Urgencias sanitarias en el verano de{' '}
            {factSources.summerHealth.season}
          </h3>
          <ul className="space-y-2 text-sm text-gray-700">
            {summerHealth.map((point) => {
              const period = summerHealthPeriod(point)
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
            Dispositivo de verano de {factSources.summerHealth.season}, previsto
            hasta el {formatFactDate(factSources.summerHealth.planEndsOn)};
            fuera de esas fechas puede no estar en servicio. En una emergencia,
            llama al 112. Fuente:{' '}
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
