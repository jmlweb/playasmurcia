import type { Messages } from '@/i18n/locale'

type MunicipalityMessages = {
  /** Breadcrumb root */
  home: string
  /** Unit only, for a number printed separately: "bandera azul" / "banderas azules" */
  blueFlagUnit: (count: number) => string
  card: {
    imageAlt: (name: string) => string
    seeBeaches: string
  }
  index: {
    documentTitle: string
    metaDescription: string
    heroAlt: string
    breadcrumb: string
    eyebrow: string
    title: string
    lead: (municipalityCount: number) => string
  }
  detail: {
    notFoundTitle: string
    documentTitle: (name: string) => string
    metaDescription: (
      name: string,
      beachCount: number,
      blueFlagCount: number,
    ) => string
    heroAlt: (name: string) => string
    title: (name: string) => string
    noResultsTitle: string
    noResultsDescription: string
    noBeachesTitle: string
    noBeachesDescription: string
    back: string
  }
  facts: {
    heading: (name: string) => string
    population: (year: number) => string
    inhabitants: (formatted: string) => string
    /** Ends with a space: the source link follows */
    source: string
    populationSource: string
    appraisedValue: (quarter: string) => string
    /** Ends with a space: the source link follows */
    appraisedNote: string
    appraisedSource: string
    income: (year: number) => string
    incomeSource: string
    touristHousing: (period: string) => string
    homes: (formatted: string) => string
    /** Ends with a space: the source link follows */
    housingNote: (beds: string, share: string) => string
    housingSource: string
    touristOffices: (count: number) => string
    officesVerified: (date: string) => string
    fiestasHeading: string
    /** Ends with a space: the gazette link follows */
    declaration: string
    /** Follows the source link, after a space */
    fiestasUpdated: (updated: string) => string
    summerHealthHeading: (season: number) => string
    /** Ends with a space: the source link follows */
    summerHealthNote: (season: number, endDate: string) => string
    /** Labels of the bar charts that rank the coastal municipalities */
    comparison: {
      population: string
      appraisedValue: string
      income: string
      housingShare: string
      regionalAverage: string
      nationalAverage: string
    }
  }
}

export const municipalityMessages: Messages<MunicipalityMessages> = {
  es: {
    home: 'Inicio',
    blueFlagUnit: (count) => (count === 1 ? 'bandera azul' : 'banderas azules'),
    card: {
      imageAlt: (name) => `Playas de ${name}`,
      seeBeaches: 'Ver playas',
    },
    index: {
      documentTitle: 'Municipios con Playas - Playas de Murcia',
      metaDescription:
        'Descubre las playas de cada municipio costero de la Región de Murcia: Cartagena, Mazarrón, San Javier, Águilas y más.',
      heroAlt: 'Costa de la Región de Murcia',
      breadcrumb: 'Municipios',
      eyebrow: 'Costa Cálida',
      title: 'Municipios con playas',
      lead: (municipalityCount) =>
        `Los ${municipalityCount} municipios costeros, por orden alfabético.`,
    },
    detail: {
      notFoundTitle: 'Municipio no encontrado',
      documentTitle: (name) => `Playas de ${name} - Playas de Murcia`,
      metaDescription: (name, beachCount, blueFlagCount) =>
        `Descubre ${beachCount === 1 ? 'la playa' : `las ${beachCount} playas`} de ${name}${blueFlagCount > 0 ? `, con ${blueFlagCount} ${blueFlagCount === 1 ? 'bandera azul' : 'banderas azules'}` : ''}, en la Región de Murcia.`,
      heroAlt: (name) => `Costa de ${name}`,
      title: (name) => `Playas de ${name}`,
      noResultsTitle: 'Sin resultados',
      noResultsDescription: 'Prueba a quitar algún filtro.',
      noBeachesTitle: 'No hay playas registradas',
      noBeachesDescription:
        'Este municipio no tiene playas catalogadas en nuestra base de datos.',
      back: '← Volver a municipios',
    },
    facts: {
      heading: (name) => `Datos de ${name}`,
      population: (year) => `Población (${year})`,
      inhabitants: (formatted) => `${formatted} habitantes`,
      source: 'Fuente: ',
      populationSource: 'INE, cifras oficiales a 1 de enero',
      appraisedValue: (quarter) =>
        `Valor tasado medio de la vivienda libre (${quarter})`,
      appraisedNote:
        'Media de todo el municipio, no es un precio de venta ni una mediana. Fuente: ',
      appraisedSource:
        'Ministerio de Transportes y Movilidad Sostenible, vía CREM',
      income: (year) => `Renta neta media por persona (${year})`,
      incomeSource: 'INE, Atlas de Distribución de Renta de los Hogares',
      touristHousing: (period) => `Viviendas turísticas (${period})`,
      homes: (formatted) => `${formatted} viviendas`,
      housingNote: (beds, share) =>
        `${beds} plazas, el ${share} del parque de viviendas. Fuente: `,
      housingSource: 'INE, estadística experimental de viviendas turísticas',
      touristOffices: (count) =>
        count === 1 ? 'Oficina de turismo' : 'Oficinas de turismo',
      officesVerified: (date) =>
        `Datos comprobados en la web oficial del ayuntamiento el ${date}.`,
      fiestasHeading: 'Fiestas de interés turístico',
      declaration: 'Declaración: ',
      fiestasUpdated: (updated) => `(actualizadas en ${updated}).`,
      summerHealthHeading: (season) =>
        `Urgencias sanitarias en el verano de ${season}`,
      summerHealthNote: (season, endDate) =>
        `Dispositivo de verano de ${season}, previsto hasta el ${endDate}; fuera de esas fechas puede no estar en servicio. En una emergencia, llama al 112. Fuente: `,
      comparison: {
        population: 'Población de los municipios costeros',
        appraisedValue: 'Valor tasado en los municipios costeros',
        income: 'Renta por persona en los municipios costeros',
        housingShare: 'Viviendas turísticas sobre el parque de viviendas',
        regionalAverage: 'Media regional',
        nationalAverage: 'Media nacional',
      },
    },
  },
  en: {
    home: 'Home',
    blueFlagUnit: (count) => (count === 1 ? 'Blue Flag' : 'Blue Flags'),
    card: {
      imageAlt: (name) => `Beaches in ${name}`,
      seeBeaches: 'See beaches',
    },
    index: {
      documentTitle: 'Municipalities with beaches - Playas de Murcia',
      metaDescription:
        'Find the beaches of each coastal municipality in the Region of Murcia, Spain: Cartagena, Mazarrón, San Javier, Águilas and more.',
      heroAlt: 'Coast of the Region of Murcia',
      breadcrumb: 'Municipalities',
      eyebrow: 'Costa Cálida',
      title: 'Municipalities with beaches',
      lead: (municipalityCount) =>
        `The ${municipalityCount} coastal municipalities, in alphabetical order.`,
    },
    detail: {
      notFoundTitle: 'Municipality not found',
      documentTitle: (name) => `Beaches in ${name} - Playas de Murcia`,
      metaDescription: (name, beachCount, blueFlagCount) =>
        `Find ${beachCount === 1 ? 'the beach' : `the ${beachCount} beaches`} of ${name}${blueFlagCount > 0 ? `, with ${blueFlagCount} ${blueFlagCount === 1 ? 'Blue Flag' : 'Blue Flags'}` : ''}, in the Region of Murcia, Spain.`,
      heroAlt: (name) => `Coast of ${name}`,
      title: (name) => `Beaches in ${name}`,
      noResultsTitle: 'No results',
      noResultsDescription: 'Try removing a filter.',
      noBeachesTitle: 'No beaches listed',
      noBeachesDescription:
        'This municipality has no beaches listed in our database.',
      back: '← Back to municipalities',
    },
    facts: {
      heading: (name) => `Facts about ${name}`,
      population: (year) => `Population (${year})`,
      inhabitants: (formatted) => `${formatted} inhabitants`,
      source: 'Source: ',
      populationSource: 'INE, official figures at 1 January',
      appraisedValue: (quarter) =>
        `Average appraised value of free-market housing (${quarter})`,
      appraisedNote:
        'Average for the whole municipality; it is not a sale price or a median. Source: ',
      appraisedSource:
        'Spanish Ministry of Transport and Sustainable Mobility, via CREM',
      income: (year) => `Average net income per person (${year})`,
      incomeSource: 'INE, Household Income Distribution Atlas',
      touristHousing: (period) => `Tourist dwellings (${period})`,
      homes: (formatted) => `${formatted} dwellings`,
      housingNote: (beds, share) =>
        `${beds} beds, ${share} of the housing stock. Source: `,
      housingSource: 'INE, experimental statistic on tourist dwellings',
      touristOffices: (count) =>
        count === 1 ? 'Tourist office' : 'Tourist offices',
      officesVerified: (date) =>
        `Details checked on the town council's official website on ${date}.`,
      fiestasHeading: 'Fiestas of tourist interest',
      declaration: 'Declaration: ',
      fiestasUpdated: (updated) => `(updated in ${updated}).`,
      summerHealthHeading: (season) =>
        `Emergency healthcare in summer ${season}`,
      summerHealthNote: (season, endDate) =>
        `Summer ${season} plan, due to run until ${endDate}; outside those dates it may not be in service. In an emergency, call 112. Source: `,
      comparison: {
        population: 'Population of the coastal municipalities',
        appraisedValue: 'Appraised value in the coastal municipalities',
        income: 'Income per person in the coastal municipalities',
        housingShare: 'Tourist dwellings as a share of the housing stock',
        regionalAverage: 'Regional average',
        nationalAverage: 'National average',
      },
    },
  },
}
