import { DEFAULT_LOCALE, type Locale } from '@/i18n/locale'
import { formatDistance } from '@/lib/geo'

/**
 * `formatDistance` writes the Spanish decimal comma ("1,2 km") and takes no
 * locale, so English swaps the separator here.
 */
export const formatLocalizedDistance = (
  km: number,
  locale: Locale = DEFAULT_LOCALE,
): string => {
  const distance = formatDistance(km)
  return locale === DEFAULT_LOCALE ? distance : distance.replace(',', '.')
}
