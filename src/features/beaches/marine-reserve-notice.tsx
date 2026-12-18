import type { MarineReserve } from '@/lib/marine-reserves'

import { useMessages } from '@/i18n/locale-context'
import { beachMessages } from '@/i18n/messages/beach'

type MarineReserveNoticeProps = {
  /** In the page language: see `getMarineReserveForZone` */
  reserve: MarineReserve
}

const linkClass =
  'underline decoration-gray-400 underline-offset-2 hover:text-ocean-700 focus-visible:ring-2 focus-visible:ring-ocean-500 focus-visible:outline-none'

const formatHectares = (value: number, separator: string) =>
  String(value).replace(/\B(?=(\d{3})+(?!\d))/g, separator)

/** Zone-level marine reserve facts: area, the integral zone and the diving rule */
export function MarineReserveNotice({ reserve }: MarineReserveNoticeProps) {
  const { marineReserve: messages, sources } = useMessages(beachMessages)
  return (
    <div
      aria-labelledby="reserva-marina-heading"
      className="rounded-xl bg-ocean-50 px-4 py-3 text-sm text-gray-900"
      role="note"
    >
      <p className="font-semibold" id="reserva-marina-heading">
        {messages.title(
          reserve.name,
          formatHectares(reserve.areaHectares, messages.thousandsSeparator),
          reserve.createdYear,
        )}
      </p>
      <p className="mt-1">{reserve.summary}</p>
      <p className="mt-1">{reserve.integralZone}</p>
      <p className="mt-1">{reserve.diving}</p>
      <p className="mt-2 text-xs text-gray-600">
        {sources}{' '}
        {reserve.sources.map((source, index) => (
          <span key={source.url}>
            {index > 0 && ' · '}
            <a
              className={linkClass}
              href={source.url}
              rel="noopener noreferrer"
              target="_blank"
            >
              {source.label}
            </a>
          </span>
        ))}
        {reserve.note && <>. {reserve.note}</>}
      </p>
    </div>
  )
}
