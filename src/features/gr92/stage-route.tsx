import { Link } from '@tanstack/react-router'

import type { Gr92Point, Gr92Stage } from '@/lib/gr92'

import { inlineLinkClass } from '@/features/planning/links'
import { useLocale, useMessages } from '@/i18n/locale-context'
import { gr92Messages } from '@/i18n/messages/gr92'
import { formatStageKm, splitStageRoute } from '@/lib/gr92'

export type StageBeach = {
  code: string
  name: string
  slug: string
  stage: number
}

type StageRouteProps = {
  stages: Gr92Stage[]
  beaches: StageBeach[]
}

// Teal depth, not traffic-light hues: difficulty is a neutral attribute.
// Unknown wording falls back to the middle step.
const middleTone = { fill: 'bg-ocean-500', text: 'text-white' }
const difficultyTone: Record<string, { fill: string; text: string }> = {
  baja: { fill: 'bg-ocean-200', text: 'text-ocean-950' },
  'baja-media': middleTone,
  alta: { fill: 'bg-ocean-800', text: 'text-white' },
}

const toneOf = (difficulty: string) =>
  difficultyTone[difficulty.toLowerCase()] ?? middleTone

const capitalize = (text: string): string =>
  text.charAt(0).toUpperCase() + text.slice(1)

function Point({ point }: { point: Gr92Point }) {
  return (
    <>
      {point.name}
      {point.locality && (
        <span className="font-normal text-gray-600"> ({point.locality})</span>
      )}
    </>
  )
}

/** The trail as a strip drawn to scale, then one compact entry per stage. */
export function StageRoute({ stages, beaches }: StageRouteProps) {
  const difficulties = [...new Set(stages.map(({ difficulty }) => difficulty))]
  const locale = useLocale()
  const text = useMessages(gr92Messages)

  return (
    <div>
      <ol
        aria-label={text.stripLabel}
        className="animate-strip-draw flex h-12 gap-0.5 overflow-hidden rounded-full sm:h-14"
      >
        {stages.map((stage) => {
          const tone = toneOf(stage.difficulty)
          return (
            <li
              key={stage.number}
              className={`flex min-w-0 items-center justify-center text-sm font-semibold tabular-nums ${tone.fill} ${tone.text}`}
              style={{ flexGrow: stage.km, flexBasis: 0 }}
            >
              <span className="sr-only">{text.stageWord} </span>
              {stage.number}
              <span className="sr-only">
                : {formatStageKm(stage.km, locale)},{' '}
                {text.difficultyPhrase(stage.difficulty)}
              </span>
            </li>
          )
        })}
      </ol>
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-gray-700">
        {difficulties.map((difficulty) => (
          <li key={difficulty} className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className={`h-3 w-3 rounded-full ${toneOf(difficulty).fill}`}
            />
            {capitalize(text.difficultyPhrase(difficulty))}
          </li>
        ))}
      </ul>

      <ol className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
        {stages.map((stage) => {
          const points = splitStageRoute(stage.route)
          const start = points[0]
          const end = points.at(-1)
          const via = points.slice(1, -1)
          const stageBeaches = beaches.filter(
            (beach) => beach.stage === stage.number,
          )
          return (
            <li key={stage.number} className="border-t border-gray-300 pt-4">
              <div className="flex items-baseline justify-between gap-4">
                <p className="text-sm font-semibold text-gray-900">
                  {text.stage(stage.number)}
                </p>
                <p className="flex items-center gap-2 text-sm text-gray-700">
                  <span
                    aria-hidden="true"
                    className={`h-3 w-3 rounded-full ${toneOf(stage.difficulty).fill}`}
                  />
                  {text.difficulty(stage.difficulty)}
                </p>
              </div>
              <p className="mt-2 text-2xl font-semibold tracking-tight text-gray-900 tabular-nums">
                {formatStageKm(stage.km, locale)}
                <span className="ml-3 text-base font-normal text-gray-600">
                  {stage.duration}
                </span>
              </p>
              <p className="mt-3 text-base font-medium text-gray-900">
                {start && <Point point={start} />}
              </p>
              {via.map((point, index) => (
                // A stage could pass the same point twice
                <p
                  key={`${String(index)}-${point.name}`}
                  className="text-sm text-gray-700"
                >
                  {text.via} <Point point={point} />
                </p>
              ))}
              <p className="text-base font-medium text-gray-900">
                <span className="font-normal text-gray-600">{text.to} </span>
                {end && <Point point={end} />}
              </p>
              {stageBeaches.length > 0 && (
                <p className="mt-3 text-sm text-gray-700">
                  {stageBeaches.map((beach, index) => (
                    <span key={beach.code}>
                      {index > 0 && ', '}
                      <Link
                        className={inlineLinkClass}
                        params={{ slug: beach.slug }}
                        to="/playas/$slug"
                      >
                        {beach.name}
                      </Link>
                    </span>
                  ))}
                </p>
              )}
            </li>
          )
        })}
      </ol>
    </div>
  )
}
