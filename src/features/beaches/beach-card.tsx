import { Link } from '@tanstack/react-router'

import type { BeachFlag } from '@/lib/beach-status-112'
import type { CardWeather } from '@/lib/open-meteo'
import type { Beach, Municipality, Tag } from '@/types/beach'

import { ResponsiveImage } from '@/components/ui/responsive-image'
import { useLocale, useMessages } from '@/i18n/locale-context'
import { beachMessages } from '@/i18n/messages/beach'
import { parseImageFilename } from '@/lib/images'
import { seasonalOccupancy } from '@/lib/occupancy'
import { OccupancyStyleMessages, OccupancyStyles } from '@/lib/status-styles'

import { beachFactLine, FlagPill, WeatherPill } from './card-pills'
import { formatLocalizedDistance } from './localized-distance'

type BeachCardProps = {
  beach: Beach
  municipality: Municipality
  tags: Tag[]
  slug: string
  eager?: boolean
  weather?: CardWeather
  distanceKm?: number
  flag?: BeachFlag
}

export function BeachCard({
  beach,
  municipality,
  tags,
  slug,
  eager,
  weather,
  distanceKm,
  flag,
}: BeachCardProps) {
  const firstPicture = beach.pictures?.[0]
  const hasPicture = Boolean(firstPicture)
  const { baseName, ext } = parseImageFilename(
    firstPicture ?? 'default-beach.png',
  )
  const allTags = (beach.tags ?? []).map((i) => tags[i]).filter(Boolean)
  const overlayTags = allTags.slice(0, 2)
  const bodyTags = allTags.slice(2, 4)
  const facts = beachFactLine(beach)
  const occupancy =
    beach.occupancyLevel && seasonalOccupancy(beach.occupancyLevel)
  const locale = useLocale()
  const { card: messages } = useMessages(beachMessages)

  return (
    <Link
      className="group flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-200/60 transition-all duration-500 ease-out hover:shadow-lg hover:ring-ocean-200 focus-visible:ring-2 focus-visible:ring-ocean-500 focus-visible:outline-none motion-safe:hover:-translate-y-1"
      params={{ slug }}
      to="/playas/$slug"
    >
      <div className="relative aspect-3/2 overflow-hidden bg-ocean-900">
        {hasPicture ? (
          <ResponsiveImage
            alt={beach.name}
            baseName={baseName}
            className="h-full w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-105"
            ext={ext}
            priority={eager ? 'high' : 'low'}
            variant="thumb"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-linear-to-br from-ocean-700 to-ocean-900">
            <svg
              aria-hidden="true"
              className="h-12 w-12 text-ocean-200"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                d="M3 15c2.483 0 4.345-3 4.345-3s1.862 3 4.345 3c2.483 0 4.345-3 4.345-3s1.862 3 4.345 3"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
              />
              <path
                d="M3 19c2.483 0 4.345-3 4.345-3s1.862 3 4.345 3c2.483 0 4.345-3 4.345-3s1.862 3 4.345 3"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
              />
            </svg>
          </div>
        )}
        <div className="absolute inset-0 bg-linear-to-t from-black/60 via-black/10 to-transparent" />
        {weather && (
          <WeatherPill
            className="absolute top-3 left-3"
            // Both top pills only fit a 3-column card without this glyph
            showWindGlyph={!occupancy}
            weather={weather}
          />
        )}
        {occupancy && (
          <span
            className={`absolute top-3 right-3 rounded-full px-2.5 py-1 text-xs font-medium ${OccupancyStyles[occupancy].solid}`}
          >
            {OccupancyStyleMessages[locale][occupancy].label}
          </span>
        )}
        {flag && <FlagPill className="absolute bottom-3 left-3" flag={flag} />}
        {overlayTags.length > 0 && (
          <div className="absolute right-3 bottom-3 flex min-w-0 flex-nowrap justify-end gap-1.5">
            {overlayTags.map((tag) => (
              <span
                key={tag.id}
                className="truncate rounded-full bg-white/95 px-2.5 py-0.5 text-xs font-medium whitespace-nowrap text-gray-900 shadow-sm"
              >
                {tag.name}
              </span>
            ))}
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="mb-1 text-lg font-semibold text-gray-900 transition-colors group-hover:text-ocean-600">
          {beach.name}
        </h3>
        <p className="text-sm text-gray-600">
          {municipality.name}
          {distanceKm !== undefined &&
            messages.distanceSuffix(
              formatLocalizedDistance(distanceKm, locale),
            )}
        </p>
        {facts && (
          <p className="mt-1 truncate text-[13px] text-gray-600">{facts}</p>
        )}
        {bodyTags.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {bodyTags.map((tag) => (
              <li
                key={tag.id}
                className="rounded-full border border-gray-200 px-2 py-0.5 text-xs text-gray-700"
              >
                {tag.name}
              </li>
            ))}
          </ul>
        )}
      </div>
    </Link>
  )
}
