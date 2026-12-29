import { Link } from '@tanstack/react-router'

import { NoPhoto } from '@/components/ui/no-photo'
import { ResponsiveImage } from '@/components/ui/responsive-image'
import { useMessages } from '@/i18n/locale-context'
import { gr92Messages } from '@/i18n/messages/gr92'
import { parseImageFilename } from '@/lib/images'

type StageBeachRowProps = {
  name: string
  slug: string
  /** Stage whose start or end is this beach */
  stage: number
  municipality: string
  picture?: string
}

/** Compact beach link for the GR-92 page: thumbnail, name, stage and town. */
export function StageBeachRow({
  name,
  slug,
  stage,
  municipality,
  picture,
}: StageBeachRowProps) {
  const { baseName, ext } = parseImageFilename(picture ?? '')
  const text = useMessages(gr92Messages)

  return (
    <Link
      className="group grid h-full grid-cols-[auto_1fr_auto] items-center gap-x-3 rounded-2xl bg-white p-2 shadow-sm ring-1 ring-gray-200/60 transition-shadow duration-200 hover:shadow-md hover:ring-ocean-300 focus-visible:ring-2 focus-visible:ring-ocean-500 focus-visible:outline-none"
      params={{ slug }}
      to="/playas/$slug"
    >
      <div className="size-14 overflow-hidden rounded-xl bg-ocean-900">
        {picture ? (
          <ResponsiveImage
            alt=""
            baseName={baseName}
            className="h-full w-full object-cover"
            ext={ext}
            thumbSizes="56px"
            variant="thumb"
          />
        ) : (
          <NoPhoto iconClassName="h-6 w-6" />
        )}
      </div>
      <div className="min-w-0">
        <h3 className="font-sans text-base leading-snug font-semibold text-gray-900 transition-colors group-hover:text-ocean-600">
          {name}
        </h3>
        <p className="text-sm text-gray-600">
          {text.stage(stage)}
          {municipality && ` · ${municipality}`}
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
