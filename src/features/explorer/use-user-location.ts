import { useCallback, useState } from 'react'

import type { LatLng } from '@/lib/geo'

import { useMessages } from '@/i18n/locale-context'
import { listingMessages } from '@/i18n/messages/listing'

type LocationState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'granted'; position: LatLng }
  | { status: 'error'; message: string }

const GEOLOCATION_TIMEOUT_MS = 10_000

type LocationMessages = (typeof listingMessages)['es']['location']

function describeError(
  error: GeolocationPositionError,
  messages: LocationMessages,
): string {
  if (error.code === error.PERMISSION_DENIED) return messages.denied
  if (error.code === error.TIMEOUT) return messages.timeout
  return messages.unknown
}

/** Tells whether the position can be read without showing a permission prompt */
export async function hasGeolocationGrant(): Promise<boolean> {
  try {
    const { state } = await navigator.permissions.query({
      name: 'geolocation',
    })
    return state === 'granted'
  } catch {
    return false
  }
}

/**
 * Asks for the browser position only when `request` is called. The position
 * lives in component state only: never in the URL, storage or the server.
 */
export function useUserLocation() {
  const [state, setState] = useState<LocationState>({ status: 'idle' })
  const { location: messages } = useMessages(listingMessages)

  const request = useCallback(
    (onGranted?: () => void) => {
      if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
        setState({ status: 'error', message: messages.unsupported })
        return
      }
      setState({ status: 'loading' })
      navigator.geolocation.getCurrentPosition(
        ({ coords }) => {
          setState({
            status: 'granted',
            position: [coords.latitude, coords.longitude],
          })
          onGranted?.()
        },
        (error) => {
          setState({ status: 'error', message: describeError(error, messages) })
        },
        { timeout: GEOLOCATION_TIMEOUT_MS, maximumAge: 5 * 60_000 },
      )
    },
    [messages],
  )

  return { state, request }
}
