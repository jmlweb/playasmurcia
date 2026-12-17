import type { MarMenorReport } from '@/lib/mar-menor-report'

import { useLocale } from '@/i18n/locale-context'
import { collectionMessages } from '@/i18n/messages/collections'
import { formatReportDate } from '@/lib/mar-menor-report'

const linkClass =
  'underline decoration-gray-400 underline-offset-2 hover:text-ocean-700 focus-visible:ring-2 focus-visible:ring-ocean-500 focus-visible:outline-none'

type MarMenorReportCardProps = {
  report: MarMenorReport
}

/** The latest IEO-CSIC report on the lagoon: no public live feed exists. */
export function MarMenorReportCard({ report }: MarMenorReportCardProps) {
  const locale = useLocale()
  const messages = collectionMessages[locale].marMenorReport

  return (
    <section
      aria-labelledby="informe-mar-menor"
      className="border-t border-gray-200 pt-12"
    >
      <h2
        className="mb-2 text-2xl font-normal tracking-tight text-gray-900"
        id="informe-mar-menor"
      >
        {messages.heading}
      </h2>
      <p className="mb-4 text-sm text-gray-600">
        {messages.latestReport(report.publisher)}
        <time dateTime={report.publishedOn}>
          {formatReportDate(report.publishedOn, locale)}
        </time>
        {messages.periodCovered(report.period)}
      </p>
      <p className="max-w-3xl text-base text-gray-800">{report.conclusion}</p>
      <p className="mt-4 text-sm text-gray-700">
        <a
          className={`font-medium ${linkClass}`}
          href={report.url}
          rel="noopener noreferrer"
          target="_blank"
        >
          {messages.readReport}
        </a>
      </p>
      <p className="mt-2 text-xs text-gray-600">
        {messages.disclaimer}
        <a
          className={linkClass}
          href={report.indexUrl}
          rel="noopener noreferrer"
          target="_blank"
        >
          {messages.allReports}
        </a>
        {messages.checkedOn}
        <time dateTime={report.checkedOn}>
          {formatReportDate(report.checkedOn, locale)}
        </time>
        .
      </p>
    </section>
  )
}
