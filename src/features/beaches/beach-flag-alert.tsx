import type { BeachFlag } from '@/lib/beach-status-112'

import { useMessages } from '@/i18n/locale-context'
import { statusMessages } from '@/i18n/messages/status'
import { SeaStateMessages } from '@/lib/beach-status-labels'

import type { BeachStatusState } from './use-beach-status'

type AlertTitleKey = 'redFlag' | 'closed'

const AlertTitles: Partial<Record<BeachFlag, AlertTitleKey>> = {
  ROJA: 'redFlag',
  'PLAYA CERRADA': 'closed',
}

type BeachFlagAlertProps = {
  state: BeachStatusState
  hasNearbyBeaches: boolean
}

// The one fact that can reverse the decision, so it goes above the directions
export function BeachFlagAlert({
  state,
  hasNearbyBeaches,
}: BeachFlagAlertProps) {
  const messages = useMessages(statusMessages).alert
  const seaStates = useMessages(SeaStateMessages)
  if (state.status !== 'success' || state.data.isOffSeason) return null

  const { flag, seaState, date, time } = state.data
  const titleKey = AlertTitles[flag]
  if (!titleKey) return null

  return (
    <div
      className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900"
      role="alert"
    >
      <p className="font-semibold">{messages[titleKey]}</p>
      <p className="mt-0.5">
        {messages.details(seaStates[seaState], date, time)}
      </p>
      {hasNearbyBeaches && (
        <a
          className="mt-1 inline-flex min-h-11 items-center rounded font-semibold underline underline-offset-2 focus-visible:ring-2 focus-visible:ring-red-700 focus-visible:outline-none"
          href="#playas-cercanas"
        >
          {messages.seeNearbyBeaches}
        </a>
      )}
    </div>
  )
}
