import { INTL_LOCALE, type Locale } from '@/i18n/locale'
import { fiestaCopy, fiestaCopyId } from '@/i18n/messages/fiestas'
import { municipalityMessages } from '@/i18n/messages/municipalities'
import {
  type Fiesta,
  FiestaLevel,
  fiestaLevelMessages,
} from '@/lib/municipality-facts'

type FiestaCalendarProps = {
  ineCode: string
  fiestas: Fiesta[]
  locale: Locale
  linkClass: string
}

const MONTHS = Array.from({ length: 12 }, (_, index) => index + 1)

const monthInitial = (month: number, locale: Locale): string =>
  new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    month: 'narrow',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(2026, month - 1, 1)))

// Stands in for the "when" line of a fiesta that has no editorial copy yet
const monthNames = (months: number[], locale: Locale): string => {
  const names = new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    month: 'long',
    timeZone: 'UTC',
  })
  const joined = months
    .map((month) => names.format(new Date(Date.UTC(2026, month - 1, 1))))
    .join(', ')
  return joined.charAt(0).toUpperCase() + joined.slice(1)
}

// One hue, darker for a wider declaration; the label carries the level itself
const levelClass: Record<FiestaLevel, string> = {
  [FiestaLevel.INTERNACIONAL]: 'border-ocean-700 bg-ocean-700 text-white',
  [FiestaLevel.NACIONAL]: 'border-ocean-200 bg-ocean-100 text-ocean-900',
  [FiestaLevel.REGIONAL]: 'border-ocean-200 bg-white text-ocean-800',
}

/**
 * Each fiesta with the months it is held in marked on a January-to-December
 * strip. The strip repeats what the "when" line says, so it is hidden from
 * assistive technology.
 */
export function FiestaCalendar({
  ineCode,
  fiestas,
  locale,
  linkClass,
}: FiestaCalendarProps) {
  const messages = municipalityMessages[locale].facts
  const copyById = fiestaCopy[locale]

  return (
    <ul className="divide-y divide-gray-200 border-y border-gray-200">
      {fiestas.map((fiesta) => {
        const id = fiestaCopyId(ineCode, fiesta.name)
        const copy = Object.hasOwn(copyById, id) ? copyById[id] : undefined
        return (
          <li
            key={id}
            className="grid gap-x-10 gap-y-3 py-4 md:grid-cols-[minmax(0,1fr)_18rem] md:items-center"
          >
            <div>
              <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="text-base font-semibold text-gray-900">
                  {fiesta.name}
                </span>
                <span
                  className={`rounded-full border px-2 py-0.5 text-xs font-medium ${levelClass[fiesta.level]}`}
                >
                  {fiestaLevelMessages[locale][fiesta.level]}
                </span>
              </span>
              {copy && (
                <span className="mt-1 block text-sm text-gray-700">
                  {copy.description}
                </span>
              )}
              <span className="mt-1 block text-xs text-gray-600">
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
            </div>
            <div>
              <span className="mb-1.5 block text-sm font-medium text-gray-900">
                {copy?.when ?? monthNames(fiesta.months, locale)}
              </span>
              <span aria-hidden="true" className="grid grid-cols-12 gap-0.5">
                {MONTHS.map((month) => (
                  <span
                    key={month}
                    className={`flex h-6 items-center justify-center rounded-sm text-[11px] font-medium uppercase ${
                      fiesta.months.includes(month)
                        ? 'bg-ocean-600 text-white'
                        : 'bg-ocean-50 text-gray-600'
                    }`}
                  >
                    {monthInitial(month, locale)}
                  </span>
                ))}
              </span>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
