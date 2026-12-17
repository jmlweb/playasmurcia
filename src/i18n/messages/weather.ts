import type { Messages } from '@/i18n/locale'
import type { CountedFlag } from '@/lib/coast-today'

type WeatherMessages = {
  /** Forecast card of a beach page */
  forecast: {
    heading: string
    regionLabel: string
    loading: string
    loadError: string
    /** Indexed by `Date.getUTCDay()`, Sunday first */
    dayNames: readonly string[]
    fullDayNames: readonly string[]
    today: (dayName: string) => string
    feelsLike: (temp: number) => string
    windUpTo: (speed: number) => string
    /** Leading space included: it follows a figure. Direction in lower case */
    fromDirection: (direction: string) => string
    water: (temp: number) => string
    uv: (uvIndex: number) => string
    wavesToday: (level: string) => string
    /** Screen-reader prefix of the rain percentage; keeps its trailing space */
    rain: string
    source: (source: string) => string
    /** Leading separator included: it follows the source */
    observedAt: (time: string) => string
  }
  /** Line of current conditions in the beach hero */
  now: {
    label: string
    wind: (speed: number, direction: string) => string
    wavesToday: (height: string) => string
  }
  /** Weather pill on beach cards */
  pill: {
    /** `abbreviation` as shown ("SO"), `direction` spelled out in lower case */
    windLabel: (
      speed: number,
      abbreviation: string,
      direction: string,
    ) => string
  }
  sun: {
    heading: string
    sunrise: (time: string) => string
    sunset: (time: string) => string
    sunsetOverWater: string
  }
  /** "Today" strips of the home page and of a municipality */
  today: {
    coastHeading: string
    municipalityHeading: (municipalityName: string) => string
    beaches: (count: number) => string
    /** "1 playa" / "3 playas" */
    beachCount: (count: number) => string
    shownOfTotal: (shown: number, total: number) => string
    /** Singular and plural, after a count: "1 verde" / "3 verdes" */
    flagCounts: Record<CountedFlag, readonly [string, string]>
    temperatureInWords: (range: string) => string
    /** Leading separator included: it follows the temperature */
    windInWords: (range: string) => string
    rangeInWords: (min: number, max: number) => string
    beachesWithData: (count: number) => string
    beachesWithFlag: (count: number) => string
    unavailable: string
    zones: string
  }
}

export const weatherMessages: Messages<WeatherMessages> = {
  es: {
    forecast: {
      heading: 'Previsión',
      regionLabel: 'Previsión meteorológica',
      loading: 'Cargando previsión meteorológica',
      loadError: 'No hemos podido cargar la previsión.',
      dayNames: ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'],
      fullDayNames: [
        'domingo',
        'lunes',
        'martes',
        'miércoles',
        'jueves',
        'viernes',
        'sábado',
      ],
      today: (dayName) => `Hoy, ${dayName}`,
      feelsLike: (temp) => `Sensación ${temp}°`,
      windUpTo: (speed) => `Viento hasta ${speed} km/h`,
      fromDirection: (direction) => ` del ${direction}`,
      water: (temp) => `Agua ${temp}°`,
      uv: (uvIndex) => `UV ${uvIndex}`,
      wavesToday: (level) => `Oleaje hoy: ${level}`,
      rain: 'Lluvia ',
      source: (source) => `Fuente: ${source}`,
      observedAt: (time) => ` · Datos de las ${time}`,
    },
    now: {
      label: 'Condiciones ahora',
      wind: (speed, direction) => `Viento ${speed} km/h ${direction}`,
      wavesToday: (height) => `Oleaje hoy ${height} m`,
    },
    pill: {
      windLabel: (speed, abbreviation) =>
        `Viento ${speed} kilómetros por hora, dirección ${abbreviation}`,
    },
    sun: {
      heading: 'Sol hoy',
      sunrise: (time) => `Amanece a las ${time}`,
      sunset: (time) => `Se pone a las ${time}`,
      sunsetOverWater:
        'Esta orilla mira a poniente: en verano el sol se pone sobre el agua.',
    },
    today: {
      coastHeading: 'Hoy en la costa',
      municipalityHeading: (municipalityName) => `Hoy en ${municipalityName}`,
      beaches: (count) => `${count} playas`,
      beachCount: (count) => (count === 1 ? '1 playa' : `${count} playas`),
      shownOfTotal: (shown, total) => `${shown} de ${total}`,
      flagCounts: {
        VERDE: ['verde', 'verdes'],
        AMARILLA: ['amarilla', 'amarillas'],
        ROJA: ['roja', 'rojas'],
        'PLAYA CERRADA': ['cerrada', 'cerradas'],
      },
      temperatureInWords: (range) => `Temperatura ${range} grados`,
      windInWords: (range) => `, viento ${range} kilómetros por hora`,
      rangeInWords: (min, max) => `entre ${min} y ${max}`,
      beachesWithData: (count) => `${count} playas con dato hoy`,
      beachesWithFlag: (count) =>
        `${count === 1 ? '1 playa' : `${count} playas`} con bandera hoy`,
      unavailable:
        'Sin datos de hoy: el tiempo y las banderas no están disponibles ahora mismo. Cada mar enlaza a sus playas.',
      zones: 'Zonas',
    },
  },
  en: {
    forecast: {
      heading: 'Forecast',
      regionLabel: 'Weather forecast',
      loading: 'Loading weather forecast',
      loadError: 'We could not load the forecast.',
      dayNames: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      fullDayNames: [
        'Sunday',
        'Monday',
        'Tuesday',
        'Wednesday',
        'Thursday',
        'Friday',
        'Saturday',
      ],
      today: (dayName) => `Today, ${dayName}`,
      feelsLike: (temp) => `Feels like ${temp}°`,
      windUpTo: (speed) => `Wind up to ${speed} km/h`,
      fromDirection: (direction) => ` from the ${direction}`,
      water: (temp) => `Water ${temp}°`,
      uv: (uvIndex) => `UV ${uvIndex}`,
      wavesToday: (level) => `Waves today: ${level}`,
      rain: 'Rain ',
      source: (source) => `Source: ${source}`,
      observedAt: (time) => ` · Data from ${time}`,
    },
    now: {
      label: 'Conditions now',
      wind: (speed, direction) => `Wind ${speed} km/h ${direction}`,
      wavesToday: (height) => `Waves today ${height} m`,
    },
    pill: {
      windLabel: (speed, _abbreviation, direction) =>
        `Wind ${speed} kilometres per hour, from the ${direction}`,
    },
    sun: {
      heading: 'Sun today',
      sunrise: (time) => `Sunrise at ${time}`,
      sunset: (time) => `Sunset at ${time}`,
      sunsetOverWater:
        'This shore faces west: in summer the sun sets over the water.',
    },
    today: {
      coastHeading: 'Today on the coast',
      municipalityHeading: (municipalityName) => `Today in ${municipalityName}`,
      beaches: (count) => `${count} beaches`,
      beachCount: (count) => (count === 1 ? '1 beach' : `${count} beaches`),
      shownOfTotal: (shown, total) => `${shown} of ${total}`,
      flagCounts: {
        VERDE: ['green', 'green'],
        AMARILLA: ['yellow', 'yellow'],
        ROJA: ['red', 'red'],
        'PLAYA CERRADA': ['closed', 'closed'],
      },
      temperatureInWords: (range) => `Temperature ${range} degrees`,
      windInWords: (range) => `, wind ${range} kilometres per hour`,
      rangeInWords: (min, max) => `between ${min} and ${max}`,
      beachesWithData: (count) => `${count} beaches with data today`,
      beachesWithFlag: (count) =>
        `${count === 1 ? '1 beach' : `${count} beaches`} with a flag today`,
      unavailable:
        'No data for today: the weather and the flags are not available right now. Each sea links to its beaches.',
      zones: 'Zones',
    },
  },
}
