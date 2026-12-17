import type { Messages } from '@/i18n/locale'
import type {
  AccessDifficulty,
  BeachSearchParams,
  OccupancyLevel,
} from '@/lib/beach-filters'

type SortOption = NonNullable<BeachSearchParams['sort']>

type ListingMessages = {
  filterPanel: {
    heading: string
    clearAll: (activeCount: number) => string
    today: string
    access: string
    /** Segment labels; the full wording lives in `AccessDifficultyMessages` */
    accessShort: Record<AccessDifficulty, string>
    summerOccupancy: string
    occupancyShort: Record<OccupancyLevel, string>
    sea: string
    needs: string
    municipality: string
    moreFilters: string
    services: string
    activities: string
    atmosphere: string
    /** Read after the count on the mobile filter button: "2 activos" */
    activeSuffix: (activeCount: number) => string
    closeFilters: string
    /** `beachCount` is already worded: "Ver 12 playas" */
    showResults: (beachCount: string) => string
    noResults: string
    skipToResults: string
  }
  chipBar: {
    access: string
    occupancy: string
    needs: string
    clear: (activeCount: number) => string
  }
  pagination: {
    label: string
    previousPage: string
    previous: string
    page: (page: number) => string
    nextPage: string
    next: string
  }
  resultsSummary: {
    /** "página" 2 "de" 5, with the numbers set in bold between the words */
    page: string
    of: string
  }
  searchBar: {
    placeholder: string
    label: string
    clear: string
  }
  sort: {
    label: string
    options: Record<SortOption, string>
  }
  zones: {
    /** Heading for beaches without a zone */
    otherBeaches: string
    showMore: (count: number, zoneName: string) => string
    showFewer: (zoneName: string) => string
  }
  explorer: {
    documentTitle: string
    metaDescription: (beachCount: number) => string
    heroAlt: string
    home: string
    intro: (beachCount: number) => string
    view: string
    list: string
    map: string
    results: string
    found: { singular: string; plural: string }
  }
  activeFilters: {
    remove: (label: string) => string
    clearAll: string
  }
  emptyResults: {
    title: string
    /** Between the last two labels of a list: "A, B y C" */
    and: string
    quoted: (query: string) => string
    searchLabel: (query: string) => string
    description: (combination: string, canRemoveOne: boolean) => string
    noBeaches: string
  }
  map: {
    region: string
    clusterLabel: (beachCount: number) => string
    touchHint: string
  }
  location: {
    denied: string
    timeout: string
    unknown: string
    unsupported: string
  }
}

export const listingMessages: Messages<ListingMessages> = {
  es: {
    filterPanel: {
      heading: 'Filtros',
      clearAll: (activeCount) => `Limpiar todo (${activeCount})`,
      today: 'Para hoy',
      access: 'Acceso',
      accessShort: { easy: 'Fácil', moderate: 'Medio', hard: 'Difícil' },
      summerOccupancy: 'Ocupación en verano',
      occupancyShort: { low: 'Baja', medium: 'Media', high: 'Alta' },
      sea: 'Mar',
      needs: 'Necesidades',
      municipality: 'Municipio',
      moreFilters: 'Más filtros',
      services: 'Servicios',
      activities: 'Actividades',
      atmosphere: 'Ambiente',
      activeSuffix: (activeCount) => (activeCount === 1 ? 'activo' : 'activos'),
      closeFilters: 'Cerrar filtros',
      showResults: (beachCount) => `Ver ${beachCount}`,
      noResults: 'Sin resultados: cambia los filtros',
      skipToResults: 'Saltar a los resultados',
    },
    chipBar: {
      access: 'Acceso',
      occupancy: 'Ocupación',
      needs: 'Necesidades',
      clear: (activeCount) => `Limpiar filtros (${activeCount})`,
    },
    pagination: {
      label: 'Paginación',
      previousPage: 'Página anterior',
      previous: 'Anterior',
      page: (page) => `Página ${page}`,
      nextPage: 'Página siguiente',
      next: 'Siguiente',
    },
    resultsSummary: { page: 'página', of: 'de' },
    searchBar: {
      placeholder: 'Buscar playa...',
      label: 'Buscar playa por nombre',
      clear: 'Limpiar búsqueda',
    },
    sort: {
      label: 'Ordenar por',
      options: {
        recomendados: 'Recomendados',
        name: 'Nombre A-Z',
        municipality: 'Municipio',
        length: 'Longitud',
        occupancy: 'Ocupación',
        cercania: 'Cerca de mí',
      },
    },
    zones: {
      otherBeaches: 'Otras playas',
      showMore: (count, zoneName) => `Ver ${count} playas más de ${zoneName}`,
      showFewer: (zoneName) => `Ver menos playas de ${zoneName}`,
    },
    explorer: {
      documentTitle: 'Todas las playas - Playas de Murcia',
      metaDescription: (beachCount) =>
        `Explora y filtra las ${beachCount} playas de la Región de Murcia. Busca por municipio, mar, servicios, actividades y más.`,
      heroAlt: 'Costa de Murcia',
      home: 'Inicio',
      intro: (beachCount) =>
        `Filtra entre ${beachCount} playas y calas del litoral murciano`,
      view: 'Vista',
      list: 'Lista',
      map: 'Mapa',
      results: 'Resultados',
      found: { singular: 'playa encontrada', plural: 'playas encontradas' },
    },
    activeFilters: {
      remove: (label) => `Quitar ${label}`,
      clearAll: 'Limpiar todo',
    },
    emptyResults: {
      title: 'No hay playas con estos filtros',
      and: 'y',
      quoted: (query) => `«${query}»`,
      searchLabel: (query) => `la búsqueda «${query}»`,
      description: (combination, canRemoveOne) =>
        `Ninguna playa reúne a la vez ${combination}.${canRemoveOne ? ' Quita uno para ver resultados.' : ''}`,
      noBeaches: 'No hay playas que mostrar.',
    },
    map: {
      region: 'Mapa de playas',
      clusterLabel: (beachCount) => `${beachCount} playas, ampliar zona`,
      touchHint: 'Usa dos dedos para mover el mapa.',
    },
    location: {
      denied:
        'No hemos podido acceder a tu ubicación. Revisa los permisos del navegador.',
      timeout: 'Tu ubicación tarda demasiado en responder. Inténtalo de nuevo.',
      unknown: 'No hemos podido determinar tu ubicación.',
      unsupported: 'Tu navegador no permite obtener la ubicación.',
    },
  },
  en: {
    filterPanel: {
      heading: 'Filters',
      clearAll: (activeCount) => `Clear all (${activeCount})`,
      today: 'For today',
      access: 'Access',
      accessShort: { easy: 'Easy', moderate: 'Medium', hard: 'Hard' },
      summerOccupancy: 'Summer occupancy',
      occupancyShort: { low: 'Low', medium: 'Medium', high: 'High' },
      sea: 'Sea',
      needs: 'Needs',
      municipality: 'Municipality',
      moreFilters: 'More filters',
      services: 'Services',
      activities: 'Activities',
      atmosphere: 'Setting',
      activeSuffix: () => 'active',
      closeFilters: 'Close filters',
      showResults: (beachCount) => `Show ${beachCount}`,
      noResults: 'No results: change the filters',
      skipToResults: 'Skip to results',
    },
    chipBar: {
      access: 'Access',
      occupancy: 'Occupancy',
      needs: 'Needs',
      clear: (activeCount) => `Clear filters (${activeCount})`,
    },
    pagination: {
      label: 'Pagination',
      previousPage: 'Previous page',
      previous: 'Previous',
      page: (page) => `Page ${page}`,
      nextPage: 'Next page',
      next: 'Next',
    },
    resultsSummary: { page: 'page', of: 'of' },
    searchBar: {
      placeholder: 'Search for a beach...',
      label: 'Search for a beach by name',
      clear: 'Clear search',
    },
    sort: {
      label: 'Sort by',
      options: {
        recomendados: 'Recommended',
        name: 'Name A-Z',
        municipality: 'Municipality',
        length: 'Length',
        occupancy: 'Occupancy',
        cercania: 'Near me',
      },
    },
    zones: {
      otherBeaches: 'Other beaches',
      showMore: (count, zoneName) =>
        `Show ${count} more beaches in ${zoneName}`,
      showFewer: (zoneName) => `Show fewer beaches in ${zoneName}`,
    },
    explorer: {
      documentTitle: 'All beaches - Playas de Murcia',
      metaDescription: (beachCount) =>
        `Explore and filter the ${beachCount} beaches of the Region of Murcia, Spain. Search by municipality, sea, services, activities and more.`,
      heroAlt: 'Murcia coast',
      home: 'Home',
      intro: (beachCount) =>
        `Filter ${beachCount} beaches and coves on the Murcia coast`,
      view: 'View',
      list: 'List',
      map: 'Map',
      results: 'Results',
      found: { singular: 'beach found', plural: 'beaches found' },
    },
    activeFilters: {
      remove: (label) => `Remove ${label}`,
      clearAll: 'Clear all',
    },
    emptyResults: {
      title: 'No beaches match these filters',
      and: 'and',
      quoted: (query) => `“${query}”`,
      searchLabel: (query) => `the search “${query}”`,
      description: (combination, canRemoveOne) =>
        `No beach has all of these at once: ${combination}.${canRemoveOne ? ' Remove one to see results.' : ''}`,
      noBeaches: 'There are no beaches to show.',
    },
    map: {
      region: 'Map of beaches',
      clusterLabel: (beachCount) => `${beachCount} beaches, zoom in`,
      touchHint: 'Use two fingers to move the map.',
    },
    location: {
      denied:
        'We could not access your location. Check your browser permissions.',
      timeout: 'Your location is taking too long to respond. Try again.',
      unknown: 'We could not work out your location.',
      unsupported: 'Your browser cannot provide your location.',
    },
  },
}
