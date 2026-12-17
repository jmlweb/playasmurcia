import type { Messages } from '@/i18n/locale'

type FooterSourceFact =
  | 'flags'
  | 'lifeguards'
  | 'blueFlag'
  | 'waterQuality'
  | 'forecast'
  | 'beachGuide'

type LayoutMessages = {
  skipToContent: string
  defaultTitle: string
  defaultDescription: string
  nav: {
    main: string
    today: string
    municipalities: string
    collections: string
    guides: string
    whenToGo: string
    whereToStay: string
    gr92: string
    seeAll: string
    searchBeaches: string
    openMenu: string
    closeMenu: string
    breadcrumb: string
  }
  languageSwitch: {
    /** Written in the language it leads to */
    label: string
    short: string
  }
  footer: {
    summary: (beachCount: number, municipalityCount: number) => string
    gr92: string
    municipalitiesHeading: string
    allMunicipalities: string
    collectionsHeading: string
    allCollections: string
    sources: string
    sourceFacts: Record<FooterSourceFact, string>
    healthMinistry: string
    and: string
    disclaimer: string
  }
  notFound: {
    title: string
    documentTitle: string
    body: string
  }
  rootError: {
    title: string
    body: string
  }
}

export const layoutMessages: Messages<LayoutMessages> = {
  es: {
    skipToContent: 'Saltar al contenido',
    defaultTitle: 'Playas de Murcia',
    defaultDescription: 'Guía de las playas de la Región de Murcia',
    nav: {
      main: 'Principal',
      today: 'Hoy',
      municipalities: 'Municipios',
      collections: 'Colecciones',
      guides: 'Guías',
      whenToGo: 'Cuándo ir',
      whereToStay: 'Dónde alojarse',
      gr92: 'GR-92, el sendero de la costa',
      seeAll: 'Ver todas →',
      searchBeaches: 'Buscar playas',
      openMenu: 'Abrir menú',
      closeMenu: 'Cerrar menú',
      breadcrumb: 'Ruta de navegación',
    },
    languageSwitch: { label: 'Versión en español', short: 'ES' },
    footer: {
      summary: (beachCount, municipalityCount) =>
        `${beachCount} playas y calas de los ${municipalityCount} municipios costeros de la Región de Murcia.`,
      gr92: 'Sendero GR-92',
      municipalitiesHeading: 'Municipios, por orden alfabético',
      allMunicipalities: 'Todos los municipios',
      collectionsHeading: 'Colecciones destacadas',
      allCollections: 'Todas las colecciones',
      sources: 'Fuentes',
      sourceFacts: {
        flags: 'Banderas del día',
        lifeguards: 'Socorristas',
        blueFlag: 'Bandera Azul',
        waterQuality: 'Calidad del agua',
        forecast: 'Previsión',
        beachGuide: 'Guía de playas',
      },
      healthMinistry: ' (Ministerio de Sanidad)',
      and: 'y',
      disclaimer: 'Proyecto personal, sin publicidad ni fines comerciales.',
    },
    notFound: {
      title: 'Página no encontrada',
      documentTitle: 'Página no encontrada - Playas de Murcia',
      body: 'La página que buscas no existe o ha sido movida. ¿Buscabas una playa?',
    },
    rootError: {
      title: 'Algo ha ido mal',
      body: 'Ha ocurrido un error inesperado. Puedes intentarlo de nuevo o volver al inicio.',
    },
  },
  en: {
    skipToContent: 'Skip to content',
    defaultTitle: 'Playas de Murcia: beaches of Murcia, Spain',
    defaultDescription: 'Guide to the beaches of the Region of Murcia, Spain',
    nav: {
      main: 'Main',
      today: 'Today',
      municipalities: 'Municipalities',
      collections: 'Collections',
      guides: 'Guides',
      whenToGo: 'When to go',
      whereToStay: 'Where to stay',
      gr92: 'GR-92, the coastal trail',
      seeAll: 'See all →',
      searchBeaches: 'Search beaches',
      openMenu: 'Open menu',
      closeMenu: 'Close menu',
      breadcrumb: 'Breadcrumb',
    },
    languageSwitch: { label: 'English version', short: 'EN' },
    footer: {
      summary: (beachCount, municipalityCount) =>
        `${beachCount} beaches and coves in the ${municipalityCount} coastal municipalities of the Region of Murcia.`,
      gr92: 'GR-92 trail',
      municipalitiesHeading: 'Municipalities, in alphabetical order',
      allMunicipalities: 'All municipalities',
      collectionsHeading: 'Featured collections',
      allCollections: 'All collections',
      sources: 'Sources',
      sourceFacts: {
        flags: 'Flags today',
        lifeguards: 'Lifeguards',
        blueFlag: 'Blue Flag',
        waterQuality: 'Water quality',
        forecast: 'Forecast',
        beachGuide: 'Beach guide',
      },
      healthMinistry: ' (Spanish Ministry of Health)',
      and: 'and',
      disclaimer: 'A personal project, with no advertising or commercial aims.',
    },
    notFound: {
      title: 'Page not found',
      documentTitle: 'Page not found - Playas de Murcia',
      body: 'The page you are looking for does not exist or has been moved. Were you looking for a beach?',
    },
    rootError: {
      title: 'Something went wrong',
      body: 'An unexpected error occurred. You can try again or go back to the home page.',
    },
  },
}
