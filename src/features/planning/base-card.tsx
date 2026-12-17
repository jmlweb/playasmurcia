import { Link } from '@tanstack/react-router'

import type { BandTone } from '@/features/planning/band'
import type { BaseCount, GoodFor } from '@/lib/stay-bases'

import { ResponsiveImage } from '@/components/ui/responsive-image'
import { Band } from '@/features/planning/band'
import { Disclosure } from '@/features/planning/disclosure'
import { FigureRow } from '@/features/planning/figure-row'
import {
  inlineLinkClass as linkClass,
  pillLinkClass,
} from '@/features/planning/links'
import { INTL_LOCALE } from '@/i18n/locale'
import { useLocale, useMessages } from '@/i18n/locale-context'
import { planningMessages } from '@/i18n/messages/planning'
import { parseImageFilename } from '@/lib/images'
import { formatStationDistance, splitSummary } from '@/lib/stay-bases'

export type BaseCardMunicipality = {
  name: string
  slug: string
  /** Beds in tourist housing across the whole municipality */
  touristBeds: number | undefined
}

export type BaseCardData = {
  id: string
  name: string
  summary: string
  goodFor: GoodFor[]
  beachCount: number
  mediterraneanCount: number
  marMenorCount: number
  lifeguardedCount: number
  counts: BaseCount[]
  train: { station: string; distanceMeters: number } | undefined
  municipalities: BaseCardMunicipality[]
  topBeaches: { name: string; slug: string }[]
  /** Cover photo of its best-rated beach that has one */
  cover: { picture: string; beachName: string; beachSlug: string } | undefined
}

type BaseCardText = (typeof planningMessages)['es']['baseCard']

const seaLine = (
  { mediterraneanCount, marMenorCount }: BaseCardData,
  text: BaseCardText,
) => {
  if (marMenorCount === 0) return text.mediterranean
  if (mediterraneanCount === 0) return text.marMenor
  return text.seaSplit(mediterraneanCount, marMenorCount)
}

type BaseCardProps = {
  base: BaseCardData
  tone?: BandTone
  /** Photo on the right from `lg`, so consecutive zones alternate */
  isFlipped?: boolean
}

/** One place to stay as a slide: a photo, one line and three figures. */
export function BaseCard({
  base,
  tone = 'sand',
  isFlipped = false,
}: BaseCardProps) {
  const locale = useLocale()
  const {
    baseCard: text,
    goodFor: goodForLabels,
    and,
  } = useMessages(planningMessages)
  const thousands = new Intl.NumberFormat(INTL_LOCALE[locale])
  const { lead, rest } = splitSummary(base.summary)
  const [strongest] = [...base.counts].sort((a, b) => b.count - a.count)
  const figures = [
    { label: text.beaches, value: String(base.beachCount) },
    { label: text.withLifeguard, value: String(base.lifeguardedCount) },
    ...(strongest
      ? [{ label: strongest.label, value: String(strongest.count) }]
      : []),
  ]
  const withBeds = base.municipalities.filter(
    (municipality) => municipality.touristBeds !== undefined,
  )
  const cover = base.cover && {
    ...base.cover,
    ...parseImageFilename(base.cover.picture),
  }

  return (
    <Band
      className="scroll-mt-24"
      id={base.id}
      labelledBy={`base-${base.id}`}
      tone={tone}
    >
      <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
        <figure className={isFlipped ? 'lg:order-2' : ''}>
          <div className="aspect-3/2 overflow-hidden rounded-2xl bg-linear-to-br from-ocean-700 to-ocean-900">
            {cover && (
              <ResponsiveImage
                alt={cover.beachName}
                baseName={cover.baseName}
                className="h-full w-full object-cover"
                ext={cover.ext}
                fullSizes="(max-width: 1024px) 100vw, 600px"
                height={800}
                width={1200}
              />
            )}
          </div>
          {cover && (
            <figcaption className="mt-2 text-sm text-gray-600">
              <Link
                className={linkClass}
                params={{ slug: cover.beachSlug }}
                to="/playas/$slug"
              >
                {cover.beachName}
              </Link>
            </figcaption>
          )}
        </figure>

        <div>
          <h2
            className="text-3xl font-normal tracking-tight text-balance text-gray-900 sm:text-4xl"
            id={`base-${base.id}`}
          >
            {base.name}
          </h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {base.goodFor.map((goodFor) => (
              <li
                key={goodFor}
                className="rounded-full border border-gray-300 px-2.5 py-0.5 text-xs text-gray-700"
              >
                {goodForLabels[goodFor]}
              </li>
            ))}
          </ul>
          <p className="mt-4 max-w-xl text-lg text-pretty text-gray-800">
            {lead}
          </p>

          <div className="mt-6">
            <FigureRow figures={figures} size="compact" />
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-1">
            {base.municipalities.map((municipality) => (
              <Link
                key={municipality.slug}
                className={pillLinkClass}
                params={{ slug: municipality.slug }}
                to="/municipios/$slug"
              >
                {text.beachesOf(municipality.name)}
              </Link>
            ))}
          </div>

          <Disclosure className="mt-3" summary={text.moreData}>
            {rest && <p className="mb-3 text-sm text-gray-800">{rest}</p>}
            {base.counts.length > 0 && (
              <dl className="mb-3 grid grid-cols-3 gap-x-6 gap-y-2">
                {base.counts.map(({ label, count }) => (
                  <div key={label}>
                    <dt className="text-sm text-gray-600">{label}</dt>
                    <dd className="font-medium text-gray-900 tabular-nums">
                      {count}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
            <ul className="space-y-1 text-sm text-gray-700">
              <li>{text.sea(seaLine(base, text))}</li>
              {base.train && (
                <li>
                  {text.train(
                    base.train.station,
                    formatStationDistance(base.train.distanceMeters, locale),
                  )}
                </li>
              )}
              {withBeds.length > 0 && (
                <li>
                  {text.beds}{' '}
                  {withBeds
                    .map(({ name, touristBeds }) =>
                      text.bedsIn(thousands.format(touristBeds ?? 0), name),
                    )
                    .join(` ${and} `)}
                  .
                </li>
              )}
              {base.topBeaches.length > 0 && (
                <li>
                  {text.startWith}{' '}
                  {base.topBeaches.map((beach, index) => (
                    <span key={beach.slug}>
                      {index > 0 && ', '}
                      <Link
                        className={linkClass}
                        params={{ slug: beach.slug }}
                        to="/playas/$slug"
                      >
                        {beach.name}
                      </Link>
                    </span>
                  ))}
                  .
                </li>
              )}
            </ul>
          </Disclosure>
        </div>
      </div>
    </Band>
  )
}
