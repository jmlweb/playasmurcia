import type { Messages } from '@/i18n/locale'

type CommonMessages = {
  /** The site name is a brand and stays in Spanish in every language */
  siteName: string
  /** "1 playa" / "43 playas" */
  beachCount: (count: number) => string
  /** Unit only, for a number printed separately: "playa" / "playas" */
  beachUnit: (count: number) => string
  allBeaches: string
  backHome: string
  retry: string
}

export const commonMessages: Messages<CommonMessages> = {
  es: {
    siteName: 'Playas de Murcia',
    beachCount: (count) => `${count} ${count === 1 ? 'playa' : 'playas'}`,
    beachUnit: (count) => (count === 1 ? 'playa' : 'playas'),
    allBeaches: 'Todas las playas',
    backHome: 'Volver al inicio',
    retry: 'Reintentar',
  },
  en: {
    siteName: 'Playas de Murcia',
    beachCount: (count) => `${count} ${count === 1 ? 'beach' : 'beaches'}`,
    beachUnit: (count) => (count === 1 ? 'beach' : 'beaches'),
    allBeaches: 'All beaches',
    backHome: 'Back to home',
    retry: 'Try again',
  },
}
