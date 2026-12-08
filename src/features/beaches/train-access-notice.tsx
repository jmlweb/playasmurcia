import type { TrainAccess } from '@/lib/train-access'

import {
  formatTimetableDate,
  formatWalkDistance,
  trainLine,
} from '@/lib/train-access'

type TrainAccessNoticeProps = {
  trainAccess: TrainAccess
}

const linkClass =
  'underline decoration-gray-400 underline-offset-2 hover:text-ocean-700 focus-visible:ring-2 focus-visible:ring-ocean-500 focus-visible:outline-none'

/** Train option for the beaches near the Los Nietos stations, with the timetable dates. */
export function TrainAccessNotice({ trainAccess }: TrainAccessNoticeProps) {
  const { weekday, saturday, sunday } = trainLine.trainsPerDirection
  return (
    <div
      className="rounded-xl bg-ocean-50 px-4 py-3 text-sm text-gray-900"
      role="note"
    >
      <p className="font-semibold">En tren</p>
      <p className="mt-1">
        La estación {trainAccess.station}, de {trainLine.name}, está a{' '}
        {formatWalkDistance(trainAccess.distanceMeters)} en línea recta. La
        línea tiene {trainLine.stationCount} estaciones y el trayecto completo
        dura {trainLine.journeyMinutes} minutos.
      </p>
      <p className="mt-1">
        Circulan {weekday} trenes por sentido los días laborables, {saturday}{' '}
        los sábados y {sunday} los domingos; en laborables, el primero sale de
        Cartagena a las {trainLine.weekdayFirstFromCartagena} y el último de Los
        Nietos a las {trainLine.weekdayLastFromLosNietos}.
      </p>
      <p className="mt-2 text-xs text-gray-600">
        Horario publicado por {trainLine.operator} para el periodo del{' '}
        {formatTimetableDate(trainLine.timetableFrom)} al{' '}
        {formatTimetableDate(trainLine.timetableUntil)}; puede cambiar, sobre
        todo en verano y festivos. Fuentes:{' '}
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
