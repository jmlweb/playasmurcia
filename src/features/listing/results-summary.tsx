import { useMessages } from '@/i18n/locale-context'
import { commonMessages } from '@/i18n/messages/common'
import { listingMessages } from '@/i18n/messages/listing'

type ResultsSummaryProps = {
  totalItems: number
  currentPage: number
  totalPages: number
  itemLabel?: { singular: string; plural: string }
  /** Announce count changes to screen readers */
  live?: boolean
}

export function ResultsSummary({
  totalItems,
  currentPage,
  totalPages,
  itemLabel,
  live = false,
}: ResultsSummaryProps) {
  const { beachUnit } = useMessages(commonMessages)
  const { resultsSummary } = useMessages(listingMessages)
  const label = itemLabel
    ? totalItems === 1
      ? itemLabel.singular
      : itemLabel.plural
    : beachUnit(totalItems)

  return (
    <p
      aria-atomic={live || undefined}
      aria-live={live ? 'polite' : undefined}
      className="text-sm text-gray-500"
      role={live ? 'status' : undefined}
    >
      <strong className="font-semibold text-gray-900">{totalItems}</strong>{' '}
      {label}
      {totalPages > 1 && (
        <>
          {' · '}
          {resultsSummary.page}{' '}
          <strong className="font-semibold text-gray-900">{currentPage}</strong>{' '}
          {resultsSummary.of}{' '}
          <strong className="font-semibold text-gray-900">{totalPages}</strong>
        </>
      )}
    </p>
  )
}
