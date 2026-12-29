import type { ReactNode } from 'react'

import { ChevronDownIcon } from '@/components/ui/icons'
import { useMessages } from '@/i18n/locale-context'
import { commonMessages } from '@/i18n/messages/common'
import { listingMessages } from '@/i18n/messages/listing'
import { zoneAnchorId } from '@/lib/zone-today'
import { groupBeachesByZone } from '@/lib/zones'

type ZoneSectionsProps<T extends { code: string; zone?: string }> = {
  /** Already filtered and sorted; the order is kept inside each zone */
  beaches: T[]
  renderBeach: (beach: T) => ReactNode
}

/** Cards a long zone shows before the rest folds away */
export const ZONE_PREVIEW_COUNT = 3
/** Folding fewer cards than this saves less than the control costs */
const MIN_FOLDED_COUNT = 3

/** One column on phones, two from `sm`, three from `xl` */
const columnsClass =
  'grid grid-cols-1 gap-x-5 sm:grid-cols-2 xl:grid-cols-3 xl:gap-x-6'

const gridClass = `${columnsClass} gap-y-3 sm:gap-y-5 xl:gap-y-6`

/**
 * A zone takes as many columns as it has beaches, so zones of one or two sit
 * side by side instead of leaving the rest of the row empty.
 */
const zoneLayout = (beachCount: number) => {
  if (beachCount === 1) return { span: '', grid: 'grid' }
  if (beachCount === 2) {
    return {
      span: 'sm:col-span-2',
      grid: 'grid grid-cols-1 gap-x-5 gap-y-3 sm:grid-cols-2 xl:gap-x-6',
    }
  }
  return { span: 'sm:col-span-2 xl:col-span-3', grid: gridClass }
}

function BeachGrid<T extends { code: string }>({
  beaches,
  className = gridClass,
  renderBeach,
}: {
  beaches: T[]
  className?: string
  renderBeach: (beach: T) => ReactNode
}) {
  return (
    <ul className={className}>
      {beaches.map((beach) => (
        // grid stretches the card to the row height, like a direct grid child
        <li key={beach.code} className="grid">
          {renderBeach(beach)}
        </li>
      ))}
    </ul>
  )
}

export function ZoneSections<T extends { code: string; zone?: string }>({
  beaches,
  renderBeach,
}: ZoneSectionsProps<T>) {
  const { beachCount } = useMessages(commonMessages)
  const { zones } = useMessages(listingMessages)

  return (
    <div className={`${columnsClass} gap-y-10 sm:gap-y-12`}>
      {groupBeachesByZone(beaches).map(({ zone, beaches: zoneBeaches }) => {
        const headingId = zoneAnchorId(zone?.id)
        const zoneName = zone?.name ?? zones.otherBeaches
        const isFolded =
          zoneBeaches.length >= ZONE_PREVIEW_COUNT + MIN_FOLDED_COUNT
        const previewBeaches = isFolded
          ? zoneBeaches.slice(0, ZONE_PREVIEW_COUNT)
          : zoneBeaches
        const foldedBeaches = isFolded
          ? zoneBeaches.slice(ZONE_PREVIEW_COUNT)
          : []
        const layout = zoneLayout(zoneBeaches.length)
        return (
          <section
            key={headingId}
            aria-labelledby={headingId}
            className={`min-w-0 ${layout.span}`}
          >
            <div className="mb-4 flex items-baseline gap-3 sm:mb-5">
              <h2
                // Below lg the zone jump bar also sticks under the navbar
                className="text-2xl font-normal tracking-tight text-gray-900 max-lg:scroll-mt-14"
                id={headingId}
              >
                {zoneName}
              </h2>
              <span className="text-sm text-gray-600">
                {beachCount(zoneBeaches.length)}
              </span>
            </div>
            <BeachGrid
              beaches={previewBeaches}
              className={layout.grid}
              renderBeach={renderBeach}
            />
            {foldedBeaches.length > 0 && (
              // Native disclosure: the folded beaches open without JavaScript
              // and stay in the HTML for crawlers and find-in-page
              <details className="group/zone mt-4 sm:mt-5 xl:mt-6">
                <summary className="inline-flex min-h-11 list-none items-center gap-1.5 rounded-full border border-ocean-200 px-5 text-sm font-medium text-ocean-600 transition-colors hover:cursor-pointer hover:bg-ocean-50 hover:text-ocean-700 focus-visible:ring-2 focus-visible:ring-ocean-500 focus-visible:ring-offset-2 focus-visible:ring-offset-sand-50 focus-visible:outline-none [&::-webkit-details-marker]:hidden">
                  <span className="group-open/zone:hidden">
                    {zones.showMore(foldedBeaches.length, zoneName)}
                  </span>
                  <span className="hidden group-open/zone:inline">
                    {zones.showFewer(zoneName)}
                  </span>
                  <ChevronDownIcon className="h-4 w-4 shrink-0 group-open/zone:rotate-180 motion-safe:transition-transform" />
                </summary>
                <div className="mt-4 sm:mt-5 xl:mt-6">
                  <BeachGrid
                    beaches={foldedBeaches}
                    renderBeach={renderBeach}
                  />
                </div>
              </details>
            )}
          </section>
        )
      })}
    </div>
  )
}
