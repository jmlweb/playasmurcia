import type { Messages } from '@/i18n/locale'
import type { Certification } from '@/types/beach'

type AssistedBathing = 'staff' | 'loan' | 'none'
type Orientation =
  | 'north'
  | 'south'
  | 'east'
  | 'west'
  | 'northeast'
  | 'northwest'
  | 'southeast'
  | 'southwest'
type Season = 'spring' | 'summer' | 'autumn' | 'winter'

type BeachMessages = {
  /** "Fuente:" / "Fuentes:", colon included, before a link or a list of links */
  source: string
  sources: string
  page: {
    documentTitle: (beachName: string) => string
    notFoundTitle: string
    breadcrumbHome: string
    errorTitle: string
    errorBody: string
  }
  gallery: {
    heading: string
    /** Alt of one picture: pictures carry no caption, so it names place and position */
    photoAlt: (
      beachName: string,
      municipalityName: string,
      position: number,
      total: number,
    ) => string
    viewLarge: (alt: string) => string
    viewAll: (total: number) => string
    imagePosition: (position: number, total: number) => string
    viewer: string
    closeViewer: string
    previousPhoto: string
    nextPhoto: string
  }
  accessRestriction: {
    title: (year: number) => string
    recurring: string
  }
  accessibility: {
    heading: string
    rating: (year: number) => string
    bathingHelp: string
    bathing: Record<AssistedBathing, string>
    season: (dates: string) => string
    oldSeason: (seasonYear: number, sheetYear: number) => string
    hours: (hours: string) => string
    equipment: string
    amphibiousChairs: (count: number) => string
    amphibiousCrutches: (count: number) => string
    walkway: string
    adaptedToilets: string
    adaptedChangingRooms: string
    adaptedShade: string
    adaptedBathingZone: string
    sourceLink: string
    sourceDetail: (year: number, fetchedOn: string) => string
    accessPictures: string
  }
  activities: { label: string; heading: string }
  services: { label: string; heading: string }
  tags: { label: string }
  card: {
    /** Appended to the municipality: " · a 1,2 km" */
    distanceSuffix: (distance: string) => string
  }
  certifications: {
    heading: string
    names: Record<Certification, string>
    descriptions: Record<Certification, string>
    season: (year: number) => string
    oldSeason: (year: number) => string
  }
  contact: { label: string; heading: string; officialWebsite: string }
  gr92: { title: string; seeStages: string }
  map: {
    label: (beachName: string) => string
    markerAlt: (beachName: string) => string
    open: string
    zoomIn: string
    zoomOut: string
    fullscreen: string
    improveMap: string
  }
  location: {
    heading: string
    address: string
    postalCode: (postalCode: string) => string
    nearestMarina: string
    marinaDistance: (distance: string) => string
    directions: string
    directionsLabel: (beachName: string) => string
  }
  marineReserve: {
    title: (name: string, hectares: string, createdYear: number) => string
    thousandsSeparator: string
  }
  nearby: {
    heading: string
    previous: string
    next: string
    distance: (distance: string) => string
    distanceInMunicipality: (
      municipalityName: string,
      distance: string,
    ) => string
  }
  practical: {
    heading: string
    beforeGoing: string
    theBeach: string
    yes: string
    no: string
    lifeguardInSeason: (year: number) => string
    lifeguard: string
    lifeguardNote: string
    access: string
    childSafe: string
    dogFriendly: string
    naturalShade: string
    summerOccupancy: string
    waterQuality: string
    waterQualityCitation: (season: number) => string
    waterQualitySource: string
    length: string
    averageWidth: string
    soil: string
    usualWaves: string
    orientation: string
    orientations: Record<Orientation, string>
    bestSeason: string
    seasons: Record<Season, string>
  }
  protectedAreas: {
    title: string
    regionalIntro: string
    /** One regional site: its protection figure and its name */
    regionalSite: (figure: string, name: string) => string
    natura: string
    marineIntro: string
    and: string
    regionalSource: string
    naturaSource: string
    buffer: (metres: number) => string
  }
  smokeFree: {
    title: string
    wholeBeach: string
    stretch: (stretch: string) => string
    sourceLink: string
    undated: string
  }
  train: {
    title: string
    station: (
      station: string,
      line: string,
      distance: string,
      stationCount: number,
      journeyMinutes: number,
    ) => string
    frequency: (
      weekday: number,
      saturday: number,
      sunday: number,
      firstFromCartagena: string,
      lastFromLosNietos: string,
    ) => string
    timetable: (operator: string, from: string, until: string) => string
  }
  schema: {
    waterQuality: string
    municipalityDescription: (name: string, beachCount: number) => string
  }
}

export const beachMessages: Messages<BeachMessages> = {
  es: {
    source: 'Fuente:',
    sources: 'Fuentes:',
    page: {
      documentTitle: (beachName) => `${beachName} - Playas de Murcia`,
      notFoundTitle: 'Playa no encontrada',
      breadcrumbHome: 'Inicio',
      errorTitle: 'No pudimos cargar esta playa',
      errorBody:
        'Ha ocurrido un error al cargar la información. Puedes intentarlo de nuevo o explorar otras playas.',
    },
    gallery: {
      heading: 'Fotos',
      photoAlt: (beachName, municipalityName, position, total) =>
        `${beachName}, ${municipalityName}: fotografía ${position} de ${total}`,
      viewLarge: (alt) => `Ver ${alt} en grande`,
      viewAll: (total) => `Ver las ${total} fotos`,
      imagePosition: (position, total) => `Imagen ${position} de ${total}`,
      viewer: 'Visor de imagen',
      closeViewer: 'Cerrar visor',
      previousPhoto: 'Foto anterior',
      nextPhoto: 'Foto siguiente',
    },
    accessRestriction: {
      title: (year) => `Acceso en verano (${year})`,
      recurring: '· cada año se publica una orden nueva',
    },
    accessibility: {
      heading: 'Accesibilidad',
      rating: (year) => `Valoración FAMDIF (${year})`,
      bathingHelp: 'Ayuda al baño',
      bathing: {
        staff:
          'Baño asistido: personal de la playa acompaña al baño en silla anfibia',
        loan: 'Préstamo de silla anfibia; hace falta ir con acompañante para el baño',
        none: 'Sin ayuda al baño',
      },
      season: (dates) => `Temporada: ${dates}`,
      oldSeason: (seasonYear, sheetYear) =>
        `. Son las fechas de ${seasonYear}: la ficha de ${sheetYear} no las actualiza`,
      hours: (hours) => `Horario: ${hours}`,
      equipment: 'Equipamiento',
      amphibiousChairs: (count) =>
        `${count} ${count === 1 ? 'silla anfibia' : 'sillas anfibias'}`,
      amphibiousCrutches: (count) =>
        `${count} ${count === 1 ? 'par de muletas anfibias' : 'pares de muletas anfibias'}`,
      walkway: 'pasarela sobre la arena',
      adaptedToilets: 'aseo adaptado',
      adaptedChangingRooms: 'vestuario adaptado',
      adaptedShade: 'zona de sombra adaptada',
      adaptedBathingZone:
        'zona de baño adaptada dentro del agua, con pasamanos y asientos',
      sourceLink: 'ficha de accesibilidad de ITREM',
      sourceDetail: (year, fetchedOn) =>
        `(datos de campo FAMDIF, temporada ${year}; consultada el ${fetchedOn}).`,
      accessPictures: 'Imágenes de los accesos (PDF)',
    },
    activities: { label: 'Actividades disponibles', heading: 'Actividades' },
    services: { label: 'Servicios disponibles', heading: 'Servicios' },
    tags: { label: 'Etiquetas' },
    card: {
      distanceSuffix: (distance) => ` · a ${distance}`,
    },
    certifications: {
      heading: 'Certificaciones',
      names: {
        'blue-flag': 'Bandera Azul',
        'q-quality': 'Q de Calidad',
        ecoplayas: 'Ecoplayas',
      },
      descriptions: {
        'blue-flag':
          'Certificación internacional de calidad ambiental y servicios',
        'q-quality': 'Distintivo de calidad turística de las playas españolas',
        ecoplayas: 'Reconocimiento a la gestión medioambiental sostenible',
      },
      season: (year) => `Temporada ${year}`,
      oldSeason: (year) => `Dato de ${year}, la última lista consultada`,
    },
    contact: {
      label: 'Información de contacto',
      heading: 'Contacto',
      officialWebsite: 'Sitio web oficial',
    },
    gr92: {
      title: 'Sendero GR-92.',
      seeStages: 'Ver las etapas del sendero',
    },
    map: {
      label: (beachName) => `Mapa de ${beachName}`,
      markerAlt: (beachName) => `Ubicación de ${beachName}`,
      open: 'Abrir mapa',
      zoomIn: 'Acercar',
      zoomOut: 'Alejar',
      fullscreen: 'Pantalla completa',
      improveMap: 'Mejorar este mapa',
    },
    location: {
      heading: 'Cómo llegar',
      address: 'Dirección:',
      postalCode: (postalCode) => `CP ${postalCode}`,
      nearestMarina: 'Puerto deportivo más cercano:',
      marinaDistance: (distance) => `, a ${distance} en línea recta`,
      directions: 'Cómo llegar',
      directionsLabel: (beachName) =>
        `Cómo llegar a ${beachName} (se abre en Google Maps en una pestaña nueva)`,
    },
    marineReserve: {
      title: (name, hectares, createdYear) =>
        `${name} · ${hectares} ha, desde ${createdYear}`,
      thousandsSeparator: '.',
    },
    nearby: {
      heading: 'Playas cercanas',
      previous: 'Anterior',
      next: 'Siguiente',
      distance: (distance) => `A ${distance}`,
      distanceInMunicipality: (municipalityName, distance) =>
        `${municipalityName} · a ${distance}`,
    },
    practical: {
      heading: 'Información práctica',
      beforeGoing: 'Antes de ir',
      theBeach: 'La playa',
      yes: 'Sí',
      no: 'No',
      lifeguardInSeason: (year) => `Socorrista en la temporada ${year}`,
      lifeguard: 'Socorrista en temporada',
      lifeguardNote: '. Las fechas y los horarios se aprueban cada año.',
      access: 'Acceso',
      childSafe: 'Apta para niños',
      dogFriendly: 'Se admiten perros',
      naturalShade: 'Sombra natural',
      summerOccupancy: 'Ocupación en verano',
      waterQuality: 'Calidad del agua',
      waterQualityCitation: (season) =>
        `Clasificación oficial UE, temporada ${season}. Fuente:`,
      waterQualitySource: 'EEA / NÁYADE (Ministerio de Sanidad)',
      length: 'Longitud',
      averageWidth: 'Anchura media',
      soil: 'Suelo',
      usualWaves: 'Oleaje habitual',
      orientation: 'Orientación',
      orientations: {
        north: 'Norte',
        south: 'Sur',
        east: 'Este',
        west: 'Oeste',
        northeast: 'Noreste',
        northwest: 'Noroeste',
        southeast: 'Sureste',
        southwest: 'Suroeste',
      },
      bestSeason: 'Mejor temporada',
      seasons: {
        spring: 'Primavera',
        summer: 'Verano',
        autumn: 'Otoño',
        winter: 'Invierno',
      },
    },
    protectedAreas: {
      title: 'Espacio protegido.',
      regionalIntro: 'La playa está en un espacio natural protegido:',
      regionalSite: (figure, name) => `${figure} ${name}`,
      natura: 'Red Natura 2000:',
      marineIntro: 'Las aguas frente a la playa forman parte de',
      and: 'y',
      regionalSource: 'Comunidad Autónoma de la Región de Murcia',
      naturaSource:
        'Agencia Europea de Medio Ambiente (Natura 2000, fin de 2024)',
      buffer: (metres) =>
        `, con un margen de ${metres} m alrededor de las coordenadas de la playa.`,
    },
    smokeFree: {
      title: 'Playa sin humo.',
      wholeBeach:
        'Forma parte de la Red de Playas sin Humo de la Región de Murcia, que recomienda no fumar en el arenal.',
      stretch: (stretch) =>
        `Forma parte de la Red de Playas sin Humo de la Región de Murcia en ${stretch}, donde se recomienda no fumar.`,
      sourceLink: 'Lista de la Consejería de Salud',
      undated: '(sin fecha de publicación).',
    },
    train: {
      title: 'En tren',
      station: (station, line, distance, stationCount, journeyMinutes) =>
        `La estación ${station}, de ${line}, está a ${distance} en línea recta. La línea tiene ${stationCount} estaciones y el trayecto completo dura ${journeyMinutes} minutos.`,
      frequency: (
        weekday,
        saturday,
        sunday,
        firstFromCartagena,
        lastFromLosNietos,
      ) =>
        `Circulan ${weekday} trenes por sentido los días laborables, ${saturday} los sábados y ${sunday} los domingos; en laborables, el primero sale de Cartagena a las ${firstFromCartagena} y el último de Los Nietos a las ${lastFromLosNietos}.`,
      timetable: (operator, from, until) =>
        `Horario publicado por ${operator} para el periodo del ${from} al ${until}; puede cambiar, sobre todo en verano y festivos.`,
    },
    schema: {
      waterQuality: 'Calidad del agua',
      municipalityDescription: (name, beachCount) =>
        `Descubre ${beachCount === 1 ? 'la playa' : `las ${beachCount} playas`} de ${name} en la Región de Murcia.`,
    },
  },
  en: {
    source: 'Source:',
    sources: 'Sources:',
    page: {
      documentTitle: (beachName) => `${beachName} - Playas de Murcia`,
      notFoundTitle: 'Beach not found',
      breadcrumbHome: 'Home',
      errorTitle: 'We could not load this beach',
      errorBody:
        'An error occurred while loading the information. You can try again or explore other beaches.',
    },
    gallery: {
      heading: 'Photos',
      photoAlt: (beachName, municipalityName, position, total) =>
        `${beachName}, ${municipalityName}: photo ${position} of ${total}`,
      viewLarge: (alt) => `View ${alt} full size`,
      viewAll: (total) => `View all ${total} photos`,
      imagePosition: (position, total) => `Image ${position} of ${total}`,
      viewer: 'Image viewer',
      closeViewer: 'Close viewer',
      previousPhoto: 'Previous photo',
      nextPhoto: 'Next photo',
    },
    accessRestriction: {
      title: (year) => `Summer access (${year})`,
      recurring: '· a new order is published every year',
    },
    accessibility: {
      heading: 'Accessibility',
      rating: (year) => `FAMDIF rating (${year})`,
      bathingHelp: 'Bathing assistance',
      bathing: {
        staff:
          'Assisted bathing: beach staff help you bathe in an amphibious chair',
        loan: 'Amphibious chair on loan; you need to bring a companion for bathing',
        none: 'No bathing assistance',
      },
      season: (dates) => `Season: ${dates}`,
      oldSeason: (seasonYear, sheetYear) =>
        `. These are the ${seasonYear} dates: the ${sheetYear} sheet does not update them`,
      hours: (hours) => `Hours: ${hours}`,
      equipment: 'Equipment',
      amphibiousChairs: (count) =>
        `${count} ${count === 1 ? 'amphibious chair' : 'amphibious chairs'}`,
      amphibiousCrutches: (count) =>
        `${count} ${count === 1 ? 'pair of amphibious crutches' : 'pairs of amphibious crutches'}`,
      walkway: 'walkway over the sand',
      adaptedToilets: 'adapted toilet',
      adaptedChangingRooms: 'adapted changing room',
      adaptedShade: 'adapted shade area',
      adaptedBathingZone:
        'adapted bathing area in the water, with handrails and seats',
      sourceLink: 'ITREM accessibility sheet',
      sourceDetail: (year, fetchedOn) =>
        `(FAMDIF field data, ${year} season; consulted on ${fetchedOn}).`,
      accessPictures: 'Pictures of the access points (PDF)',
    },
    activities: { label: 'Available activities', heading: 'Activities' },
    services: { label: 'Available services', heading: 'Services' },
    tags: { label: 'Tags' },
    card: {
      distanceSuffix: (distance) => ` · ${distance} away`,
    },
    certifications: {
      heading: 'Certifications',
      names: {
        'blue-flag': 'Blue Flag',
        'q-quality': 'Q for Quality',
        ecoplayas: 'Ecoplayas',
      },
      descriptions: {
        'blue-flag':
          'International certification for environmental quality and services',
        'q-quality': 'Tourism quality mark for Spanish beaches',
        ecoplayas: 'Recognition of sustainable environmental management',
      },
      season: (year) => `${year} season`,
      oldSeason: (year) => `${year} data, from the latest list consulted`,
    },
    contact: {
      label: 'Contact information',
      heading: 'Contact',
      officialWebsite: 'Official website',
    },
    gr92: {
      title: 'GR-92 trail.',
      seeStages: 'See the trail stages',
    },
    map: {
      label: (beachName) => `Map of ${beachName}`,
      markerAlt: (beachName) => `Location of ${beachName}`,
      open: 'Open map',
      zoomIn: 'Zoom in',
      zoomOut: 'Zoom out',
      fullscreen: 'Full screen',
      improveMap: 'Improve this map',
    },
    location: {
      heading: 'Getting there',
      address: 'Address:',
      postalCode: (postalCode) => `Postcode ${postalCode}`,
      nearestMarina: 'Nearest marina:',
      marinaDistance: (distance) => `, ${distance} away in a straight line`,
      directions: 'Directions',
      directionsLabel: (beachName) =>
        `Directions to ${beachName} (opens in Google Maps in a new tab)`,
    },
    marineReserve: {
      title: (name, hectares, createdYear) =>
        `${name} · ${hectares} ha, since ${createdYear}`,
      thousandsSeparator: ',',
    },
    nearby: {
      heading: 'Nearby beaches',
      previous: 'Previous',
      next: 'Next',
      distance: (distance) => `${distance} away`,
      distanceInMunicipality: (municipalityName, distance) =>
        `${municipalityName} · ${distance} away`,
    },
    practical: {
      heading: 'Practical information',
      beforeGoing: 'Before you go',
      theBeach: 'The beach',
      yes: 'Yes',
      no: 'No',
      lifeguardInSeason: (year) => `Lifeguard in the ${year} season`,
      lifeguard: 'Lifeguard in season',
      lifeguardNote: '. Dates and hours are approved each year.',
      access: 'Access',
      childSafe: 'Suitable for children',
      dogFriendly: 'Dogs allowed',
      naturalShade: 'Natural shade',
      summerOccupancy: 'Summer occupancy',
      waterQuality: 'Water quality',
      waterQualityCitation: (season) =>
        `Official EU classification, ${season} season. Source:`,
      waterQualitySource: 'EEA / NÁYADE (Spanish Ministry of Health)',
      length: 'Length',
      averageWidth: 'Average width',
      soil: 'Surface',
      usualWaves: 'Usual waves',
      orientation: 'Orientation',
      orientations: {
        north: 'North',
        south: 'South',
        east: 'East',
        west: 'West',
        northeast: 'Northeast',
        northwest: 'Northwest',
        southeast: 'Southeast',
        southwest: 'Southwest',
      },
      bestSeason: 'Best season',
      seasons: {
        spring: 'Spring',
        summer: 'Summer',
        autumn: 'Autumn',
        winter: 'Winter',
      },
    },
    protectedAreas: {
      title: 'Protected area.',
      regionalIntro: 'The beach lies in a protected natural area:',
      // Name first: the Spanish names contain "y", so a trailing figure in
      // brackets keeps each site apart in a list joined by "and"
      regionalSite: (figure, name) => `${name} (${figure})`,
      natura: 'Natura 2000 network:',
      marineIntro: 'The waters off the beach are part of',
      and: 'and',
      regionalSource: 'Autonomous Community of the Region of Murcia',
      naturaSource: 'European Environment Agency (Natura 2000, end of 2024)',
      buffer: (metres) =>
        `, with a ${metres} m margin around the beach coordinates.`,
    },
    smokeFree: {
      title: 'Smoke-free beach.',
      wholeBeach:
        "It is part of the Region of Murcia's Smoke-free Beaches Network, which recommends not smoking on the sand.",
      stretch: (stretch) =>
        `It is part of the Region of Murcia's Smoke-free Beaches Network in ${stretch}, where it is recommended not to smoke.`,
      sourceLink: 'List from the regional Department of Health',
      undated: '(no publication date).',
    },
    train: {
      title: 'By train',
      station: (station, line, distance, stationCount, journeyMinutes) =>
        `${station} station, on ${line}, is ${distance} away in a straight line. The line has ${stationCount} stations and the full journey takes ${journeyMinutes} minutes.`,
      frequency: (
        weekday,
        saturday,
        sunday,
        firstFromCartagena,
        lastFromLosNietos,
      ) =>
        `There are ${weekday} trains each way on weekdays, ${saturday} on Saturdays and ${sunday} on Sundays; on weekdays, the first leaves Cartagena at ${firstFromCartagena} and the last leaves Los Nietos at ${lastFromLosNietos}.`,
      timetable: (operator, from, until) =>
        `Timetable published by ${operator} for the period from ${from} to ${until}; it may change, especially in summer and on public holidays.`,
    },
    schema: {
      waterQuality: 'Water quality',
      municipalityDescription: (name, beachCount) =>
        `Discover ${beachCount === 1 ? 'the beach' : `the ${beachCount} beaches`} of ${name} in the Region of Murcia.`,
    },
  },
}
