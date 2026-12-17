import { DEFAULT_LOCALE, type Locale, type Messages } from '@/i18n/locale'

export type WaveLevel = 'bajo' | 'moderado' | 'alto'

/** The level keys are Spanish words that are also shown; these are per locale. */
export const WaveLevelMessages: Messages<Record<WaveLevel, string>> = {
  es: { bajo: 'bajo', moderado: 'moderado', alto: 'alto' },
  en: { bajo: 'low', moderado: 'moderate', alto: 'high' },
}

const DECIMAL_SEPARATOR: Messages<string> = { es: ',', en: '.' }

/**
 * Significant wave height in metres mapped to a bather-friendly level.
 * Thresholds follow the Douglas sea scale: calm/smooth below 0.5 m,
 * slight up to 1.25 m, moderate or rougher above.
 */
export function getWaveLevel(waveHeight: number): WaveLevel {
  if (waveHeight < 0.5) return 'bajo'
  if (waveHeight < 1.25) return 'moderado'
  return 'alto'
}

/**
 * Formats metres with one decimal and a Spanish decimal comma: 0.4 -> "0,4".
 * English keeps the decimal point.
 */
export function formatWaveHeight(
  waveHeight: number,
  locale: Locale = DEFAULT_LOCALE,
): string {
  return (Math.round(waveHeight * 10) / 10)
    .toFixed(1)
    .replace('.', DECIMAL_SEPARATOR[locale])
}
