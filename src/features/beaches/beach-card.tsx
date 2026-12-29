import { Link } from '@tanstack/react-router'

import type { BeachFlag } from '@/lib/beach-status-112'
import type { CardWeather } from '@/lib/open-meteo'
import type { Beach, Municipality, Tag } from '@/types/beach'

import { NoPhoto } from '@/components/ui/no-photo'
import { ResponsiveImage } from '@/components/ui/responsive-image'
import { useLocale, useMessages } from '@/i18n/locale-context'
import { beachMessages } from '@/i18n/messages/beach'
import { formatDistance } from '@/lib/geo'
import { parseImageFilename } from '@/lib/images'
import { seasonalOccupancy } from '@/lib/occupancy'
import { OccupancyStyleMessages, OccupancyStyles } from '@/lib/status-styles'

import { beachFactLine, FlagPill, WeatherPill } from './card-pills'

type BeachCardProps = {
  beach: Beach
  municipality: Municipality
  tags: Tag[]
  slug: string
  /** False where every beach belongs to the municipality the page is about */
  showMunicipality?: boolean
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
  showMunicipality = true,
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
  const allTags = (beach.tags ?? [])
    .map((i) => tags[i])
    .filter((tag) => tag !== undefined)
  const overlayTags = allTags.slice(0, 2)
  const bodyTags = allTags.slice(2, 4)
  const facts = beachFactLine(beach)
  const occupancy =
    beach.occupancyLevel && seasonalOccupancy(beach.occupancyLevel)
  const locale = useLocale()
  const { card: messages } = useMessages(beachMessages)
  const place = [
    showMunicipality ? municipality.name : '',
    distanceKm === undefined
      ? ''
      : messages.distanceSuffix(formatDistance(distanceKm, locale)),
  ].join('')

  return (
    // Phones get a compact row and larger screens a photo card. Same elements
    // in both, so conditions and flags are never written twice: from `sm` they
    // share the photo's grid cell, below it they close the text column.
    <Link
      className="group grid grid-cols-[7.5rem_minmax(0,1fr)] grid-rows-[1fr_auto] overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-200/60 transition-all duration-200 ease-out hover:shadow-md hover:ring-ocean-200 focus-visible:ring-2 focus-visible:ring-ocean-500 focus-visible:outline-none sm:grid-cols-1 sm:grid-rows-[auto_1fr] sm:duration-500 sm:hover:shadow-lg sm:motion-safe:hover:-translate-y-1"
      params={{ slug }}
      to="/playas/$slug"
    >
      <div className="relative col-start-1 row-span-2 row-start-1 min-h-32 overflow-hidden bg-ocean-900 sm:row-span-1 sm:row-start-1 sm:aspect-3/2 sm:min-h-0">
        {hasPicture ? (
          <ResponsiveImage
            alt={beach.name}
            baseName={baseName}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-105"
            ext={ext}
            priority={eager ? 'high' : 'low'}
            thumbSizes="(max-width: 639px) 120px, (max-width: 1024px) 50vw, 400px"
            variant="thumb"
          />
        ) : (
          <div className="absolute inset-0">
            <NoPhoto iconClassName="h-8 w-8 sm:h-12 sm:w-12" />
          </div>
        )}
        {/* The pills carry their own surface: this only settles bright photos */}
        {hasPicture && (
          <div className="absolute inset-0 hidden bg-linear-to-t from-black/60 via-black/10 to-transparent sm:block" />
        )}
        {overlayTags.length > 0 && (
          <div className="absolute right-3 bottom-3 hidden min-w-0 flex-nowrap justify-end gap-1.5 sm:flex">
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
      <div className="col-start-2 row-start-1 flex min-w-0 flex-col px-4 py-3 sm:col-start-1 sm:row-start-2 sm:p-6">
        <h3 className="text-base leading-snug font-semibold text-gray-900 transition-colors group-hover:text-ocean-600 sm:mb-1 sm:text-lg sm:leading-7">
          {beach.name}
        </h3>
        {place && <p className="text-sm text-gray-600">{place}</p>}
        {facts && (
          <p className="text-[13px] text-gray-600 sm:mt-1 sm:truncate">
            {facts}
          </p>
        )}
        {bodyTags.length > 0 && (
          <ul className="mt-3 hidden flex-wrap gap-1.5 sm:flex">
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
      {(weather ?? occupancy ?? flag) && (
        <div className="col-start-2 row-start-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 px-4 pb-3 sm:relative sm:col-start-1 sm:row-start-1 sm:content-start sm:items-start sm:justify-between sm:p-3">
          {weather && (
            <WeatherPill
              className="max-sm:bg-transparent max-sm:p-0 max-sm:shadow-none"
              // Both top pills only fit a 3-column card without this glyph
              showWindGlyph={!occupancy}
              weather={weather}
            />
          )}
          {occupancy && (
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-medium sm:ml-auto sm:py-1 ${OccupancyStyles[occupancy].solid}`}
            >
              {OccupancyStyleMessages[locale][occupancy].label}
            </span>
          )}
          {flag && (
            <FlagPill
              className="max-sm:bg-transparent max-sm:p-0 max-sm:shadow-none sm:absolute sm:bottom-3 sm:left-3"
              flag={flag}
            />
          )}
        </div>
      )}
    </Link>
  )
}
