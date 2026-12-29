import { Link } from '@tanstack/react-router'

import { ResponsiveImage } from '@/components/ui/responsive-image'
import { useLocale } from '@/i18n/locale-context'
import { parseImageFilename } from '@/lib/images'

import { formatMunicipalityMeta } from './municipality-card'

type MunicipalityRowProps = {
  name: string
  slug: string
  beachCount: number
  blueFlagCount: number
  coverPicture?: string
  /** Marked from outside, e.g. while its label on the coast chart is pointed at */
  isActive?: boolean
  /** One level below the heading above the list, so no level is skipped */
  headingLevel?: 'h2' | 'h3'
}

/**
 * Compact municipality link for lists that sit beside other content, where
 * the photo card of the municipalities index would take the page over.
 */
export function MunicipalityRow({
  name,
  slug,
  beachCount,
  blueFlagCount,
  coverPicture,
  isActive = false,
  headingLevel: Heading = 'h3',
}: MunicipalityRowProps) {
  const { baseName, ext } = parseImageFilename(coverPicture ?? '')
  const locale = useLocale()

  return (
    <Link
      className={`group grid h-full grid-cols-[auto_1fr_auto] items-center gap-x-3 rounded-2xl bg-white p-2 shadow-sm ring-1 transition-shadow duration-200 hover:shadow-md hover:ring-ocean-300 focus-visible:ring-2 focus-visible:ring-ocean-500 focus-visible:outline-none ${isActive ? 'ring-ocean-400' : 'ring-gray-200/60'}`}
      params={{ slug }}
      to="/municipios/$slug"
    >
      <div className="size-14 overflow-hidden rounded-xl bg-linear-to-br from-ocean-700 to-ocean-900">
        {coverPicture && (
          <ResponsiveImage
            alt=""
            baseName={baseName}
            className="h-full w-full object-cover"
            ext={ext}
            thumbSizes="56px"
            variant="thumb"
          />
        )}
      </div>
      <div className="min-w-0">
        <Heading className="font-sans text-lg leading-snug font-semibold text-gray-900 transition-colors group-hover:text-ocean-600 lg:max-xl:text-base">
          {name}
        </Heading>
        <p className="text-sm text-gray-600">
          {formatMunicipalityMeta(beachCount, blueFlagCount, locale)}
        </p>
      </div>
      <svg
        aria-hidden="true"
        className="arrow-nudge mr-1 h-4 w-4 text-ocean-600"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          d="M17 8l4 4m0 0l-4 4m4-4H3"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
        />
      </svg>
    </Link>
  )
}
