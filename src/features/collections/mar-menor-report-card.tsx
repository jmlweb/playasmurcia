import type { MarMenorReport } from '@/lib/mar-menor-report'

import { formatReportDate } from '@/lib/mar-menor-report'

const linkClass =
  'underline decoration-gray-400 underline-offset-2 hover:text-ocean-700 focus-visible:ring-2 focus-visible:ring-ocean-500 focus-visible:outline-none'

type MarMenorReportCardProps = {
  report: MarMenorReport
}

/** The latest IEO-CSIC report on the lagoon: no public live feed exists. */
export function MarMenorReportCard({ report }: MarMenorReportCardProps) {
  return (
    <section
      aria-labelledby="informe-mar-menor"
      className="rounded-2xl border border-sand-200 bg-white p-5 sm:p-6"
    >
      <h2
        className="mb-1 text-xl font-normal text-gray-900"
        id="informe-mar-menor"
      >
        Estado del Mar Menor
      </h2>
      <p className="mb-4 text-sm text-gray-600">
        Último informe científico del {report.publisher},{' '}
        <time dateTime={report.publishedOn}>
          {formatReportDate(report.publishedOn)}
        </time>
        . Periodo analizado: {report.period}.
      </p>
      <p className="max-w-3xl text-base text-gray-800">{report.conclusion}</p>
      <p className="mt-4 text-sm text-gray-700">
        <a
          className={`font-medium ${linkClass}`}
          href={report.url}
          rel="noopener noreferrer"
          target="_blank"
        >
          Leer el informe (PDF)
        </a>
      </p>
      <p className="mt-2 text-xs text-gray-600">
        Resumen propio de las conclusiones del informe; no es un dato en tiempo
        real. Los informes salen sin fecha fija:{' '}
        <a
          className={linkClass}
          href={report.indexUrl}
          rel="noopener noreferrer"
          target="_blank"
        >
          todos los informes del IEO-CSIC
        </a>
        . Comprobado el{' '}
        <time dateTime={report.checkedOn}>
          {formatReportDate(report.checkedOn)}
        </time>
        .
      </p>
    </section>
  )
}
