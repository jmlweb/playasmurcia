import { Link } from '@tanstack/react-router'

import { ResponsiveImage } from '@/components/ui/responsive-image'
import { useMessages } from '@/i18n/locale-context'
import { commonMessages } from '@/i18n/messages/common'
import { parseImageFilename } from '@/lib/images'

type CollectionRowProps = {
  slug: string
  title: string
  beachCount: number
  coverPicture?: string
}

/**
 * Compact collection link for phones, where one photo card per collection
 * makes the index several screens long. Same shape as `MunicipalityRow`.
 */
export function CollectionRow({
  slug,
  title,
  beachCount,
  coverPicture,
}: CollectionRowProps) {
  const { baseName, ext } = parseImageFilename(coverPicture ?? '')
  const { beachCount: formatBeachCount } = useMessages(commonMessages)

  return (
    <Link
      className="group grid h-full grid-cols-[auto_1fr_auto] items-center gap-x-3 rounded-2xl bg-white p-2 shadow-sm ring-1 ring-gray-200/60 transition-shadow duration-200 hover:shadow-md hover:ring-ocean-300 focus-visible:ring-2 focus-visible:ring-ocean-500 focus-visible:outline-none"
      params={{ slug }}
      to="/colecciones/$slug"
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
        <h3 className="font-sans text-lg leading-snug font-semibold text-gray-900 transition-colors group-hover:text-ocean-600">
          {title}
        </h3>
        <p className="text-sm text-gray-600">{formatBeachCount(beachCount)}</p>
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
