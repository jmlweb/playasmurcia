import type { ProtectedAreas } from '@/lib/protected-areas'

import { useLocale, useMessages } from '@/i18n/locale-context'
import { beachMessages } from '@/i18n/messages/beach'
import {
  NaturaTypeMessages,
  formatRegionalFigure,
  isMarineSite,
  protectedAreasSources,
} from '@/lib/protected-areas'

type ProtectedAreasNoticeProps = {
  areas: ProtectedAreas
}

const linkClass =
  'underline decoration-gray-400 underline-offset-2 hover:text-ocean-700 focus-visible:ring-2 focus-visible:ring-ocean-500 focus-visible:outline-none'

const joinNames = (items: string[], and: string) =>
  items.length <= 1
    ? (items[0] ?? '')
    : `${items.slice(0, -1).join(', ')} ${and} ${items[items.length - 1]}`

/** Regional protected spaces and Natura 2000 sites the beach sits in, with the sea apart */
export function ProtectedAreasNotice({ areas }: ProtectedAreasNoticeProps) {
  const locale = useLocale()
  const { protectedAreas: messages, sources } = useMessages(beachMessages)
  const landSites = areas.natura2000.filter((site) => !isMarineSite(site))
  const marineSites = areas.natura2000.filter(isMarineSite)
  if (
    areas.regional.length === 0 &&
    landSites.length === 0 &&
    marineSites.length === 0
  ) {
    return null
  }

  const natura = (sites: typeof landSites) =>
    joinNames(
      sites.map(
        (site) =>
          `${site.name} (${NaturaTypeMessages[locale][site.type]} ${site.code})`,
      ),
      messages.and,
    )

  return (
    <p
      className="rounded-xl bg-ocean-50 px-4 py-3 text-sm text-gray-900"
      role="note"
    >
      <span className="font-semibold">{messages.title}</span>{' '}
      {areas.regional.length > 0 && (
        <>
          {messages.regionalIntro}{' '}
          {joinNames(
            areas.regional.map((site) =>
              messages.regionalSite(
                formatRegionalFigure(site.figure, locale),
                site.name,
              ),
            ),
            messages.and,
          )}
          .{' '}
        </>
      )}
      {landSites.length > 0 && (
        <>
          {messages.natura} {natura(landSites)}.{' '}
        </>
      )}
      {marineSites.length > 0 && (
        <>
          {messages.marineIntro} {natura(marineSites)}.{' '}
        </>
      )}
      <span className="text-gray-600">
        {sources}{' '}
        <a
          className={linkClass}
          href={protectedAreasSources.regional.url}
          rel="noopener noreferrer"
          target="_blank"
        >
          {messages.regionalSource}
        </a>{' '}
        {messages.and}{' '}
        <a
          className={linkClass}
          href={protectedAreasSources.natura2000.url}
          rel="noopener noreferrer"
          target="_blank"
        >
          {messages.naturaSource}
        </a>
        {messages.buffer(protectedAreasSources.bufferMetres)}
      </span>
    </p>
  )
}
