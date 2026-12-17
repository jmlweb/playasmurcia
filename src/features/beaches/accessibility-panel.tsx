import type { AccessibilitySheet } from '@/lib/accessibility'

import { useLocale, useMessages } from '@/i18n/locale-context'
import { beachMessages } from '@/i18n/messages/beach'
import { getAccessibilitySource } from '@/lib/accessibility'
import {
  explainAccessibilityCategory,
  formatAccessibilityHours,
  formatAccessibilitySeason,
} from '@/lib/accessibility-format'

type AccessibilityPanelProps = {
  /** In the page language: see `getAccessibilitySheet` */
  sheet: AccessibilitySheet
}

const linkClass =
  'rounded underline decoration-gray-400 underline-offset-2 hover:text-ocean-700 focus-visible:ring-2 focus-visible:ring-ocean-500 focus-visible:outline-none'

const capitalize = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1)

/** FAMDIF accessibility sheet, shown as facts with the season they describe */
export function AccessibilityPanel({ sheet }: AccessibilityPanelProps) {
  const locale = useLocale()
  const { accessibility: messages, source } = useMessages(beachMessages)
  const equipment = [
    sheet.amphibiousChairs !== undefined && sheet.amphibiousChairs > 0
      ? messages.amphibiousChairs(sheet.amphibiousChairs)
      : undefined,
    sheet.amphibiousCrutches !== undefined && sheet.amphibiousCrutches > 0
      ? messages.amphibiousCrutches(sheet.amphibiousCrutches)
      : undefined,
    sheet.walkway ? messages.walkway : undefined,
    sheet.adaptedToilets ? messages.adaptedToilets : undefined,
    sheet.adaptedChangingRooms ? messages.adaptedChangingRooms : undefined,
    sheet.adaptedShade ? messages.adaptedShade : undefined,
    sheet.adaptedBathingZone ? messages.adaptedBathingZone : undefined,
  ].filter((item): item is string => item !== undefined)
  const categoryReading = explainAccessibilityCategory(sheet.category, locale)
  const season = sheet.season
    ? formatAccessibilitySeason(sheet.season, locale)
    : undefined
  // Some 2026 sheets still carry the dates of an earlier summer
  const isOldSeason = season?.year !== undefined && season.year !== sheet.year

  return (
    <section aria-labelledby="accesibilidad-heading">
      <h2
        className="mb-4 text-3xl font-normal tracking-tight text-gray-900"
        id="accesibilidad-heading"
      >
        {messages.heading}
      </h2>
      <dl className="space-y-3 text-gray-700">
        <div>
          <dt className="text-sm text-gray-600">
            {messages.rating(sheet.year)}
          </dt>
          <dd className="font-medium text-gray-900">
            {capitalize(sheet.category)}
          </dd>
          {categoryReading && (
            <dd className="max-w-[65ch] text-sm text-pretty">
              {categoryReading}
            </dd>
          )}
        </div>
        {sheet.assistedBathing && (
          <div>
            <dt className="text-sm text-gray-600">{messages.bathingHelp}</dt>
            <dd className="font-medium text-gray-900">
              {messages.bathing[sheet.assistedBathing]}
            </dd>
            {season && (
              <dd className="text-sm">
                {messages.season(season.text)}
                {season.year !== undefined &&
                  isOldSeason &&
                  messages.oldSeason(season.year, sheet.year)}
              </dd>
            )}
            {sheet.hours && (
              <dd className="max-w-[65ch] text-sm text-pretty">
                {messages.hours(formatAccessibilityHours(sheet.hours, locale))}
              </dd>
            )}
          </div>
        )}
        {equipment.length > 0 && (
          <div>
            <dt className="text-sm text-gray-600">{messages.equipment}</dt>
            <dd className="font-medium text-gray-900">
              {capitalize(equipment.join(', '))}.
            </dd>
          </div>
        )}
      </dl>
      <p className="mt-4 text-sm text-gray-600">
        {source}{' '}
        <a
          className={linkClass}
          href={sheet.sourceUrl}
          rel="noopener noreferrer"
          target="_blank"
        >
          {messages.sourceLink}
        </a>{' '}
        {messages.sourceDetail(
          sheet.year,
          getAccessibilitySource(locale).fetchedOnText,
        )}
        {sheet.imagesUrl && (
          <>
            {' '}
            <a
              className={linkClass}
              href={sheet.imagesUrl}
              rel="noopener noreferrer"
              target="_blank"
            >
              {messages.accessPictures}
            </a>
            .
          </>
        )}
      </p>
    </section>
  )
}
