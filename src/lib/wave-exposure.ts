import type { Messages } from '@/i18n/locale'

export type WaveExposure = 'expuesta' | 'resguardada'

/** What each exposure means for a bather, as a sentence of its own. */
export const WaveExposureMessages: Messages<Record<WaveExposure, string>> = {
  es: {
    expuesta: 'Llega de frente a la playa',
    resguardada: 'No llega de frente a la playa',
  },
  en: {
    expuesta: 'Comes straight onto the beach',
    resguardada: 'Does not come straight onto the beach',
  },
}

// Waves arriving from within this angle of the direction the beach faces hit it
const EXPOSED_HALF_ANGLE_DEGREES = 90

function angularDifference(a: number, b: number): number {
  const diff = Math.abs(a - b) % 360
  return diff > 180 ? 360 - diff : diff
}

/**
 * @param shoreBearing Compass degrees the beach faces seaward.
 * @param waveDirection Compass degrees the waves come from (Open-Meteo convention).
 */
export function getWaveExposure(
  shoreBearing: number,
  waveDirection: number,
): WaveExposure {
  return angularDifference(shoreBearing, waveDirection) <=
    EXPOSED_HALF_ANGLE_DEGREES
    ? 'expuesta'
    : 'resguardada'
}
