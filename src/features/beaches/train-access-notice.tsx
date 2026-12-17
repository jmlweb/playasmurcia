import type { TrainAccess } from '@/lib/train-access'

import { useLocale, useMessages } from '@/i18n/locale-context'
import { beachMessages } from '@/i18n/messages/beach'
import {
  formatTimetableDate,
  formatWalkDistance,
  getTrainLine,
} from '@/lib/train-access'

type TrainAccessNoticeProps = {
  trainAccess: TrainAccess
}

const linkClass =
  'underline decoration-gray-400 underline-offset-2 hover:text-ocean-700 focus-visible:ring-2 focus-visible:ring-ocean-500 focus-visible:outline-none'

/** Train option for the beaches near the Los Nietos stations, with the timetable dates. */
export function TrainAccessNotice({ trainAccess }: TrainAccessNoticeProps) {
  const locale = useLocale()
  const { train: messages, sources } = useMessages(beachMessages)
  const trainLine = getTrainLine(locale)
  const { weekday, saturday, sunday } = trainLine.trainsPerDirection
  return (
    <div
      className="rounded-xl bg-ocean-50 px-4 py-3 text-sm text-gray-900"
      role="note"
    >
      <p className="font-semibold">{messages.title}</p>
      <p className="mt-1">
        {messages.station(
          trainAccess.station,
          trainLine.name,
          formatWalkDistance(trainAccess.distanceMeters, locale),
          trainLine.stationCount,
          trainLine.journeyMinutes,
        )}
      </p>
      <p className="mt-1">
        {messages.frequency(
          weekday,
          saturday,
          sunday,
          trainLine.weekdayFirstFromCartagena,
          trainLine.weekdayLastFromLosNietos,
        )}
      </p>
      <p className="mt-2 text-xs text-gray-600">
        {messages.timetable(
          trainLine.operator,
          formatTimetableDate(trainLine.timetableFrom, locale),
          formatTimetableDate(trainLine.timetableUntil, locale),
        )}{' '}
        {sources}{' '}
        <a
          className={linkClass}
          href={trainLine.map.url}
          rel="noopener noreferrer"
          target="_blank"
        >
          {trainLine.map.label}
        </a>{' '}
        ·{' '}
        <a
          className={linkClass}
          href={trainLine.timetable.url}
          rel="noopener noreferrer"
          target="_blank"
        >
          {trainLine.timetable.label}
        </a>
      </p>
    </div>
  )
}
