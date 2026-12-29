# Data Schema

This document describes the data structure for beaches in the Region of Murcia, Spain.

> **Source of truth**: `src/db/schema.ts` (database) and `src/types/beach.ts` (TypeScript types). This document is a human-readable reference — always verify against source files when in doubt.

## Data Files

| File                           | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | Count               |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------- |
| `beaches.json`                 | Main dataset with all beach information                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | 193 beaches         |
| `municipalities.json`          | Coastal municipalities with INE codes                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | 8 municipalities    |
| `seas.json`                    | Sea names (indexed array)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | 2 seas              |
| `activities.json`              | Beach activities (indexed array)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | 10 activities       |
| `services.json`                | Beach services (indexed array); `assisted-bathing` (index 9) is set from `accessibility.json`. `umbrellas` (index 4) and `sunbeds` (index 5) are **not verified** against any official source: an LLM guessed them from descriptions, so they are kept only where the beach `description` or `access` mentions sombrillas or hamacas (checked by `src/lib/rental-services-data.test.ts`)                                                                                                                                                                      | 10 services         |
| `tags.json`                    | Beach tags for categorization (indexed array)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | 17 tags             |
| `certification-seasons.json`   | Season year of each certification list, keyed by certification (`{ "blue-flag": 2026, "q-quality": 2024 }`). Written by `scripts/add-certifications.js`; not migrated to the DB — the site bundles it at build time                                                                                                                                                                                                                                                                                                                                           | 2 entries           |
| `picture-credits.json`         | Author, licence and source page of pictures sourced from Wikimedia Commons, keyed by the picture filename used in `pictures` (`{ "wm-geo-567.jpg": { author, license, source, title, descriptionUrl } }`). Written by `scripts/source-wikimedia-pictures.ts` when a candidate is approved; not migrated to the DB. Only CC BY, CC BY-SA, CC0 and public domain are accepted. Pictures from earlier sourcing runs have no entry yet                                                                                                                            | 2 entries           |
| `zones.json`                   | Hand-curated beach zones (see [Zones](#zones)): the zone list, the mapping of every ITREM locality label, manual assignments with a reason, and `unresolved` beaches with a reason. Bundled by `src/lib/zones.ts` for names and order                                                                                                                                                                                                                                                                                                                         | 30 zones            |
| `smoke-free-beaches.json`      | The 16 spaces of the regional Red de Playas sin Humo keyed by beach code, with the covered stretch when the list names only part of a beach, the source URL and the confirmation note (the list is undated; the 30 May 2025 press release confirms 16). Bundled by `src/lib/beach-notices.ts`; not migrated                                                                                                                                                                                                                                                   | 16 codes            |
| `access-restrictions.json`     | Published summer vehicle limits and shuttles keyed by beach code (`{ year, recurring, summary, shuttle?, sourceLabel, sourceUrl, shuttleSourceLabel?, shuttleSourceUrl? }`): Calblanque (BORM order each year), Puntas de Calnegre (access-ordering service, no ban) and Cuatro Calas (2026 regional barriers, dates not published). The year is shown on the page so stale data is visible. Bundled by `src/lib/beach-notices.ts`; not migrated                                                                                                              | 23 codes            |
| `accessibility.json`           | FAMDIF accessibility sheet per beach as published on the ITREM beach pages, keyed by beach code (`{ year, category, assistedBathing?: 'staff' \| 'loan' \| 'none', amphibiousChairs?, amphibiousCrutches?, walkway?, adaptedToilets?, adaptedChangingRooms?, adaptedShade?, adaptedBathingZone?, season?, hours?, bookingNote?, sourceUrl, imagesUrl? }`). Written by `scripts/fetch-beach-accessibility.ts`; bundled by `src/lib/accessibility.ts`; not migrated. `assistedBathing: 'staff'` is mirrored as the `assisted-bathing` service in `beaches.json` | 67 codes            |
| `lifeguard-seasons.json`       | Lifeguard periods and daily hours per beach from Anexo I of the yearly Plan COPLA operativo, keyed by beach code (`{ periods: [{ dates, hours? }] }`; `dates` is Spanish display text, `hours` is `HH:MM–HH:MM` and is absent when the annex gives none). Top level: `source`, `sourceLabel`, `sourceUrl`, `year`, `approvedOn`, `verifiedOn`. Hand-transcribed from the annex PDF; bundled by `src/lib/lifeguard-season.ts`; not migrated                                                                                                                    | 79 codes            |
| `marinas.json`                 | The 19 leisure ports from the ITREM `puerto_deportivo` pages with coordinates, site and phone, plus the 3 excluded entries and why. Bundled by `src/lib/marinas.ts` (nearest marina per beach at render time); not migrated                                                                                                                                                                                                                                                                                                                                   | 19 marinas          |
| `marine-reserves.json`         | Marine reserves shown at zone level (`zones` lists the zone ids): area, creation year, summary, integral zone and the diving authorisation rule, with sources. Bundled by `src/lib/marine-reserves.ts`; not migrated                                                                                                                                                                                                                                                                                                                                          | 1 reserve           |
| `protected-areas.json`         | Natura 2000 sites (EEA, end-2024 release) and regional Espacios Naturales Protegidos (CARM WFS) within 200 m of each beach, keyed by beach code (`{ natura2000: [{ code, name, type }], regional: [{ code, name, figure, norm }] }`). Written by `scripts/fetch-protected-areas.ts`; bundled by `src/lib/protected-areas.ts`, which also marks the marine-only sites; not migrated                                                                                                                                                                            | 158 codes           |
| `beach-dimensions.json`        | Official length and average width per beach from the ITREM sheet ("Características"), keyed by beach code (`{ officialLength?, officialWidth?, officialWidthRange?: [min, max], sourceUrl }`). Written by `scripts/fetch-itrem-dimensions.ts`; bundled by `src/lib/beach-dimensions.ts`; not migrated. `length` in `beaches.json` stays the OSM value                                                                                                                                                                                                         | 154 codes           |
| `municipality-facts.json`      | Official facts per municipality, keyed by INE code (see [Municipality facts](#municipality-facts)). Bundled by `src/lib/municipality-facts.ts` at build time; not migrated to the DB                                                                                                                                                                                                                                                                                                                                                                          | 7 blocks            |
| `mar-menor-report.json`        | The latest IEO-CSIC (BELICH) report on the Mar Menor: date, period, one-sentence conclusion and links (see [Mar Menor report](#mar-menor-report)). Bundled by `src/lib/mar-menor-report.ts` at build time; not migrated to the DB                                                                                                                                                                                                                                                                                                                             | 1 object            |
| `sea-temperature-normals.json` | Monthly mean sea surface temperature (°C, January first) of the Mediterranean coastal waters of Murcia for 1991–2020, from the Copernicus Marine reprocessed SST analysis (see [Sea temperature normals](#sea-temperature-normals)). Written by `scripts/sea-temperature-normals.py`; bundled by `src/lib/sea-temperature-normals.ts`; not migrated                                                                                                                                                                                                           | 12 months           |
| `climate-normals.json`         | AEMET monthly air climate normals (mean daily maximum and minimum, rain days, sun hours) for the coastal stations that have them (see [Climate normals](#climate-normals)). Written by `scripts/fetch-climate-normals.ts`; bundled by `src/lib/climate-normals.ts`; not migrated                                                                                                                                                                                                                                                                              | 2 stations          |
| `stay-bases.json`              | Hand-edited places to base a stay, each a group of zone ids with a summary and the needs it serves (see [Stay bases](#stay-bases)). Bundled by `src/lib/stay-bases.ts`; not migrated                                                                                                                                                                                                                                                                                                                                                                          | 10 bases            |
| `gr92.json`                    | GR-92 coastal trail: length, the nine stages and the beaches at stage points, from the ITREM guide (see [GR-92 trail](#gr-92-trail)). Bundled by `src/lib/gr92.ts` at build time; not migrated to the DB                                                                                                                                                                                                                                                                                                                                                      | 9 stages, 6 beaches |
| `train-access.json`            | Renfe Cercanías Cartagena line 1: stations, journey time, trains per day and the beaches near its Mar Menor stations (see [Train access](#train-access)). Bundled by `src/lib/train-access.ts` at build time; not migrated to the DB                                                                                                                                                                                                                                                                                                                          | 2 beaches           |
| `source/itrem-localities.json` | Raw ITREM locality labels per beach code, fetched on 2026-11-06 by `scripts/assign-zones.ts --fetch`. Evidence for `zone`; not migrated, not bundled                                                                                                                                                                                                                                                                                                                                                                                                          | 193 codes           |

## Data Sources

Data is aggregated from multiple official sources:

- **Region of Murcia Open Data**: https://datosabiertos.regiondemurcia.es
- **AEMET (Weather Agency)**: https://www.aemet.es - Beach predictions API
- **112 Region of Murcia**: https://www.112rmurcia.es - Emergency/safety info
- **Descriptions**: Hand-edited Spanish copy (Oct 2026 rewrite), grounded in the beach's own data fields. The EN/FR/DE `translations` field inside `beaches.json` is older Gemma output, not shown on the site; the English site reads `data/translations/en/` (see [English translations](#english-translations))
- **Access**: Hand-edited Spanish copy (Oct 2026 rewrite), rebuilt from the official texts of the first import
- **Zones**: Locality line of the ITREM beach pages (Instituto de Turismo de la Región de Murcia), `https://itrem.carm.es/es/playa/<slug>-<code>/`, curated by hand in `zones.json`. See [Zones](#zones)

## Schemas

### Beach

```typescript
interface Beach {
  // Required - Basic
  code: string // Unique beach identifier
  name: string // Beach name (Spanish)
  municipality: number // Index into municipalities.json
  sea: number // Index into seas.json (0=Mediterráneo, 1=Mar Menor)
  coordinates: [number, number] // [latitude, longitude]

  // Required - Characteristics
  soilType: string // Sand/rock type description
  nudist: boolean // Nudist beach
  promenade: boolean // Has seafront promenade
  anchorageZone: boolean // Boat anchoring allowed
  dogFriendly: boolean // Officially allows dogs
  lifeguard: boolean // Has lifeguard service (COPLA) in summer
  services: number[] // Indices into services.json
  activities: number[] // Indices into activities.json

  // Required - Content
  description: string // Hand-edited tourist description, markdown subset (see below)
  access: string // Hand-edited directions, same markdown subset as description
  nearby: string[] // Nearby beach codes, closest first
  orientation: string // Cardinal direction (east, southeast, etc.)
  shoreBearing: number // Integer 0-359, compass degrees the beach faces seaward (see Shore Bearing in business-rules.md)
  instagramHashtag: string // Instagram hashtag for the beach

  // Optional
  occupancyLevel?: 'low' | 'medium' | 'high' // Typical crowd level
  campingNearby?: boolean // Camping within 3km
  metaDescription?: string // Generated and no longer rendered; pages use getBeachSummary(description)
  seoKeywords?: string[] // SEO keywords (5-10 items)
  certifications?: ('blue-flag' | 'q-quality' | 'ecoplayas')[] // Official certifications; season year per list in certification-seasons.json
  bestSeason?: ('spring' | 'summer' | 'autumn' | 'winter')[] // Best visiting seasons
  district?: string // District within municipality
  zone?: string // Zone id from zones.json (e.g. "la-manga"); absent only for beaches in zones.json `unresolved`
  phone?: string // Emergency contact
  email?: string // Contact email
  realUrl?: string // Official website URL
  address?: string // Street or locality line from the official source (43 beaches, Mazarrón/Águilas/Lorca); never just the municipality name
  postalCode?: string // Five-digit postal code (42 beaches)
  waves?: string // Wave conditions (MODERADO, etc.)
  pictures?: string[] // Image filenames; pictures[0] is the hand-picked cover
  pictureQualityScore?: 0 | 1 | 2 | 3 // Derived from `pictures` + `public/pictures` files (see `pnpm score:picture-quality`)
  aemetId?: string // AEMET beach code for weather API
  length?: number // Beach length in meters (from OSM); the page and the score prefer the ITREM length in beach-dimensions.json when published
  accessDifficulty?: 'easy' | 'moderate' | 'hard' // How difficult to reach (~61% easy, ~22% moderate, ~17% hard)
  childSafe?: boolean // Safe for young children (~38% true)
  naturalShade?: boolean // Has natural shade from cliffs/trees (~29% true)
  waterQuality?: 'excellent' | 'good' | 'sufficient' | 'poor' // Official EU bathing-water class (Directive 2006/7/EC); absent when no sampling point matches
  waterQualitySource?: {
    // Set exactly when waterQuality is set (pnpm tsx scripts/add-bathing-water-quality.ts)
    season: number // Bathing season the class belongs to (e.g. 2025)
    samplingPointId: string // EEA bathingWaterIdentifier, always "ES620…" (Región de Murcia)
    samplingPointName: string
    distanceMeters: number // Integer, beach coordinates to sampling point, at most 500
    profileUrl?: string // NÁYADE bathing-water profile (https), cited on the beach page
  }
  translations?: {
    en: { description: string }
    fr: { description: string }
    de: { description: string }
  }
  tags?: number[] // Indices into tags.json
}
```

### Activity

```typescript
interface Activity {
  id: string // Unique identifier (e.g., "swimming")
  name: string // Spanish display name (e.g., "Natación")
  icon: string // Icon identifier for UI
}
```

### Service

```typescript
interface Service {
  id: string // Unique identifier (e.g., "parking")
  name: string // Spanish display name (e.g., "Parking")
  icon: string // Icon identifier for UI
}
```

### Tag

```typescript
interface Tag {
  id: string // Unique identifier (e.g., "familiar")
  name: string // Spanish display name (e.g., "Familiar")
}
```

### Municipality

```typescript
interface Municipality {
  name: string // Municipality name (Spanish)
  id: string // 5-digit INE code (starts with "30")
}
```

### Sea

```typescript
interface Sea {
  name: string // Sea name (Spanish)
  jellyfishRisk: string // Risk level: "low" | "moderate"
}
```

### Sea temperature normals

`data/sea-temperature-normals.json` holds one object written by `scripts/sea-temperature-normals.py`.

| Field                            | Meaning                                                                                                                                                       |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `source`                         | Attribution text the Copernicus Marine licence asks for, shown as the link text                                                                               |
| `product`, `productTitle`, `doi` | Copernicus Marine product `SST_MED_SST_L4_REP_OBSERVATIONS_010_021` (daily, 0.05°, satellite foundation SST)                                                  |
| `sourceUrl`                      | DOI link shown on the page                                                                                                                                    |
| `period`                         | `{ from, to }`, the reference years, both included (WMO standard 1991–2020)                                                                                   |
| `area`                           | Box (`west`, `east`, `south`, `north`), `coastCells` (how many 0.05° cells from land a sea cell may be, about 5 km each) and `cellCount` (sea cells averaged) |
| `computedOn`                     | ISO date of the run                                                                                                                                           |
| `months`                         | 12 means in °C with one decimal, January first: the mean over the years of each year's monthly mean of the daily coastal average                              |

The product masks the Mar Menor as land, so the lagoon has no normals and the Mar Menor collection shows none.

### Climate normals

`data/climate-normals.json` holds one object written by `scripts/fetch-climate-normals.ts` from the AEMET OpenData endpoint `valores/climatologicos/normales/estacion/{id}`.

| Field                                         | Meaning                                                                                                              |
| --------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `source`, `sourceUrl`                         | Link text and AEMET page shown under the table                                                                       |
| `attribution`                                 | `© AEMET`, the credit AEMET asks for when its data is reproduced                                                     |
| `period`                                      | `{ from, to }`, read from the dataset's own metadata (1991–2020)                                                     |
| `fetchedOn`                                   | ISO date of the run                                                                                                  |
| `stations[]`                                  | `id` (AEMET indicativo), `name`, `area` (stretch of coast it speaks for) and four arrays of 12 values, January first |
| `stations[].maxTemperature`, `minTemperature` | Mean of the daily maximum and minimum in °C (`tm_max_md`, `tm_min_md`)                                               |
| `stations[].rainDays`                         | Mean days with 1 mm of precipitation or more (`np_010_md`)                                                           |
| `stations[].sunHours`                         | Mean daily hours of sunshine (`inso_md`), or `null` when the station does not record it                              |

Only San Javier Aeropuerto (`7031`) and Cartagena (`7012C`) have normals on this coast. Águilas (`7002Y`) has too few years on record and returns empty values, so the south coast has no station of its own. Cartagena has no sunshine normals.

### Stay bases

`data/stay-bases.json` is hand-edited: `verifiedOn` and `bases[]`, in coast order from north to south.

| Field            | Meaning                                                                                                                                                     |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`             | Stable id, also the anchor on `/donde-alojarse`                                                                                                             |
| `name`           | Display name                                                                                                                                                |
| `zones`          | Zone ids from `data/zones.json`. Every zone belongs to exactly one base (checked by `src/lib/stay-bases.test.ts`)                                           |
| `summary`        | One to three sentences of own copy: geography and what the counted figures show, no accommodation advice                                                    |
| `goodFor`        | One or more of `ninos`, `calas`, `sin-coche`, `tranquilidad`, `ambiente`; an unknown value throws at load                                                   |
| `coverBeachCode` | Optional. Code of the beach whose first picture covers the card, for bases where the automatic pick breaks the photo rule (see Covers in business-rules.md) |

The figures on each card are not stored: `buildBaseProfile` counts them from the beach catalogue.

### Mar Menor report

`data/mar-menor-report.json` holds one object, the newest report listed at <https://belich.ieo.csic.es/publicaciones/> by the period it covers (the page is not in date order: older reports are uploaded late).

| Field         | Meaning                                                                                  |
| ------------- | ---------------------------------------------------------------------------------------- |
| `title`       | Report title as printed on its cover                                                     |
| `publisher`   | Shown in the card ("IEO-CSIC, proyecto BELICH2")                                         |
| `publishedOn` | ISO date of the report PDF                                                               |
| `period`      | Period the report covers, as Spanish prose                                               |
| `conclusion`  | One Spanish sentence paraphrasing the report's own conclusion; never a judgement of ours |
| `url`         | `https` link to the PDF                                                                  |
| `indexUrl`    | The publications page                                                                    |
| `checkedOn`   | ISO date the publications page was last checked for a newer report                       |

No public real-time feed exists (RPT-079), so the card always names the report date and the check date.

### GR-92 trail

`data/gr92.json` holds the trail copy for `/gr-92` and the notices on beach pages.

| Field                               | Meaning                                                                                                              |
| ----------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `source`, `sourceUrl`, `sourceYear` | The ITREM brochure "Aventuras al aire libre" (`PTMDOC_1_1432016.pdf`, 2016), section "El sendero de la Costa Cálida" |
| `stagesBy`                          | Who proposed the stage split (Natursport, as the guide says)                                                         |
| `lengthText`                        | The guide's wording, "casi 180 km". The stages add up to 179.55 km. Never use the unsourced 163 km figure            |
| `start`, `end`                      | Trail ends in the region, as Spanish prose                                                                           |
| `stages`                            | `{ number, route, km, difficulty, duration }[]`, copied from the guide's table                                       |
| `beaches`                           | Beach code → one Spanish sentence on what the guide says of the trail there                                          |

Only beaches or localities the guide names as stage points get a notice: El Mojón (666), Estrella de Mar (570), Portmán (560), La Azohía (582), La Calera (524) and Cabezo de la Pelea (639). The guide's "Playa de la Hita" and "Playa El Arenal (Los Urrutias)" are not in `beaches.json` under those names; our "Playa El Arenal" (561) is in La Manga and our "Cala Cerrada" (658) is in Cabo Tiñoso, so neither is linked. Keep the code order of `gr92BeachCodes` in `src/lib/gr92.ts` in step with this map.

### Train access

`data/train-access.json` describes Renfe Cercanías Cartagena line 1 (Cartagena–Los Nietos) for the beach pages near its Mar Menor stations.

| Field                                                   | Meaning                                                                                                                         |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `line`, `operator`                                      | Line name as shown, and Renfe                                                                                                   |
| `stationCount`                                          | 15, on the Renfe map of September 2025 and in the GTFS                                                                          |
| `journeyMinutes`                                        | End-to-end time in the GTFS                                                                                                     |
| `trainsPerDirection`                                    | Trains each way on a working day, a Saturday and a Sunday, counted in the GTFS                                                  |
| `weekdayFirstFromCartagena`, `weekdayLastFromLosNietos` | First and last working-day departures in the GTFS                                                                               |
| `timetableFrom`, `timetableUntil`                       | ISO dates the GTFS feed covers; shown on the page so the frequency reads as dated                                               |
| `mapLabel`, `mapUrl`, `timetableLabel`, `timetableUrl`  | The two Renfe sources cited                                                                                                     |
| `beaches`                                               | Beach code → `{ station, distanceMeters }`: nearest Mar Menor station and the straight-line distance from the beach coordinates |

Every figure comes from `scripts/cercanias-cartagena-timetable.ts`, never from memory or third-party sites. Only Playa Los Nietos (684, about 300 m) and Playa de Islas Menores (530, about 1.6 km) are within 2.5 km of a station. The `access` copy in `beaches.json` is unchanged, so no DB migration is needed.

### Municipality facts

`data/municipality-facts.json` has seven blocks. Each `values` map is keyed by the 5-digit INE code from `municipalities.json`. A municipality without a key shows nothing for that block (no estimate).

```typescript
{
  population: {
    source: string
    sourceUrl: string
    year: number
    values: Record<string, number>
  }
  appraisedValue: {
    source: string
    sourceUrl: string
    quarter: string
    regionalAverage: number
    values: Record<string, number>
  } // €/m²
  income: {
    source: string
    sourceUrl: string
    apiUrl: string // INE JSON API, whole table; filter series by Nombre "<Municipio>. Dato base. Renta neta media por persona. "
    year: number // Income year (ADRH 2024 = income 2024, published 2026-10-19)
    publishedOn: string
    nationalAverage: number
    note: string // Comparability caveat shown on the page
    values: Record<string, number> // € per person, net
  }
  touristHousing: {
    source: string
    sourceUrl: string
    apiUrls: string[] // Tables 39363 (homes, beds) and 39366 (share %)
    period: string // Reference month, e.g. "mayo de 2026"
    releaseFrequency: string // From the INE page: twice a year, May and November
    nationalSharePercent: number
    values: Record<string, { homes: number; beds: number; sharePercent: number }>
  }
  touristOffices: {
    source: string
    verifiedOn: string
    values: Record<
      string,
      { name: string; address: string; phone: string; url: string }[]
    >
  }
  summerHealth: {
    source: string
    sourceUrl: string
    season: number // Summer the plan belongs to
    publishedOn: string // ISO date of the note
    planEndsOn: string // ISO date the summer plan as a whole ends
    values: Record<
      string,
      { name: string; detail: string; from?: string; until?: string }[] // from/until only when the note dates that point
    >
  }
  fiestas: {
    source: string
    sourceUrl: string
    updated: string // "Actualizado" line of the ITREM lists, as Spanish prose
    values: Record<
      string,
      {
        name: string
        level: "internacional" | "nacional" | "regional" // The ITREM list the fiesta is on
        months: number[] // Months it is usually held in, 1 (January) to 12
        reference: string // Gazette issue: "BOE n.º 202, 21-08-2018" or "BORM n.º 73, 28-03-1995"
        referenceUrl: string // boe.es document or borm.es anuncio PDF
      }[]
    >
  }
}
```

- **Population**: INE table 2883, 1 January 2025, all 8 municipalities. API: `https://servicios.ine.es/wstempus/js/ES/DATOS_TABLA/2883?tip=AM&nult=1` (series "<Municipality>. Total. Total habitantes. Personas.").
- **Appraised value**: mean appraised value of free-market housing ("Total vivienda libre" block only, not "up to 5 years old"), Ministry of Transport, published by CREM (`sec71.pdf`), Q2 2026. Only Águilas, Cartagena, Lorca, Mazarrón and San Javier appear in the table; San Pedro del Pinatar, La Unión and Los Alcázares have no figure. It is municipality-wide, so Lorca's value mostly reflects inland housing. It is not a median or a sale price, and the page says so. Notarial (Penotariado) data is excluded: no documented API or reuse terms.
- **Tourist offices**: the CARM open dataset `OficinasdeTurismo.json` (22 entries for our municipalities, last updated Feb 2024) was only a lead. On 2026-11-07 each office was re-checked on the municipality's own site and the file stores the current values. The dataset was stale for Lorca (moved to Palacio de Guevara), Mazarrón (new phone), La Unión (now at the Museo Minero) and San Javier (Plaza de España). Cartagena and San Pedro del Pinatar show no office until their official pages are readable; the Águilas information points (Calabardina, La Colonia, Las Delicias) and the La Manga points are not listed for the same reason.
- **Summer health points**: the Servicio Murciano de Salud note of 30 June 2026 (`https://www.murciasalud.es/-/la-asistencia-sanitaria-de-la-región-de-murcia-se-refuerza-este-verano-con-455-médicos-más`), read on 2026-12-08. It names the stable coastal SUAP and UME by municipality and the summer reinforcements; only Los Alcázares (26 June to 18 October) and the Puerto de Mazarrón SVAE (to 1 September) carry their own dates, and the plan as a whole ran to 30 September 2026. The La Manga-Centro UME and the La Manga Norte SVAE are listed under both Cartagena and San Javier, because the note places them on La Manga without naming a municipality. Torre Pacheco is in the note but is not one of our municipalities. The Veneziola summer consultorio named in RPT-079 is not in the note and is left out. The note gives no addresses or phone numbers, so none are shown.
- **Fiestas**: the three ITREM lists of fiestas declared of tourist interest (Internacional `DOCUMENTOS_4_1896.pdf`, Nacional `_1897.pdf`, Regional `_1899.pdf`, each "Actualizado: septiembre 2026"), linked from `https://www.itrem.es/itrem/fiestas_interes_turistico/`. The lists give the level but no gazette, so each declaration was located and read in the BOE or the BORM on 2026-12-08: 15 fiestas in seven municipalities; Mazarrón has none. `level` follows the ITREM list. Two fiestas on the Regional list were declared by the State as plain "Fiesta de Interés Turístico" and have no regional order in the BORM, so their reference is the BOE: Virgen del Carmen, San Pedro del Pinatar (BOE-A-1965-14675) and Semana de la Huerta, Los Alcázares (BOE-A-1986-1027, which omits "Internacional" from the name). The San Clemente order is headed 6 November 1995 but signed 16 November; the page cites the BORM issue, not the order date. `months` and the editorial copy in `src/i18n/messages/fiestas.ts` (a "when" line and a one-sentence description per fiesta, in Spanish and English, keyed by `<INE code>/<name>`) are not from the ITREM lists: they give the usual time of year, checked on 2026-12-18 against recent programmes, and name no exact dates because those move every year. A test fails when a fiesta lacks its copy in either language.

### Zones

A zone is the place visitors use to think about the coast: a locality (Lo Pagán, Santiago de la Ribera, Isla Plana) or a tourism area (La Manga del Mar Menor, Calblanque, Cabo Cope). The municipality page groups its beaches by zone. `district` cannot do this: it is sparse and mixes naming styles.

**Source.** ITREM beach pages, `https://itrem.carm.es/es/playa/<slug>-<code>/`, show a locality line under the beach name, such as `LO PAGAN (San Pedro del Pinatar)`. The page ID is our beach `code`, and the slug part of the URL is ignored. The line is not in the open dataset `Playas.json`. The pages are served as ISO-8859-1 (Latin-1), so decode them as Latin-1 before reading names.

**Coverage on 2026-11-06** (`data/source/itrem-localities.json`): 157 of 193 codes have a page, 154 pages have a label, and there are 36 distinct labels. 21 labels name only the municipality (for example `Mazarrón`). The task that introduced zones measured 148 labels and 34 values on 2026-11-04; the snapshot is the reference.

**Curation** (`data/zones.json`):

```typescript
{
  zones: { id: string; name: string; kind: "locality" | "area"; municipalities: number[] }[]  // Coastal order, north to south-west
  itremLabels: Record<string, string | null>   // Every raw ITREM label → zone id; null when it names only the municipality
  manual: Record<string, { zone: string; reason: string }>  // Beach code → zone, overriding or filling in ITREM
  unresolved: Record<string, string>           // Beach code → why no zone is assigned
}
```

- Zone names restore the diacritics ITREM drops (`LO PAGAN` → `Lo Pagán`, `LA AZOHIA` → `La Azohía`).
- `kind: "area"` marks tourism or protected areas (La Manga del Mar Menor, Calblanque, Cabo Tiñoso, Cabo Cope, Cuatro Calas, Salinas de San Pedro); everything else is a locality.
- A zone can span municipalities: La Manga del Mar Menor is in Cartagena and San Javier.
- Calblanque is not La Manga: ITREM labels some Calblanque beaches `LA MANGA DEL MAR MENOR`, and `manual` overrides them.
- Every beach has a zone or an entry in `unresolved`. The 60 beaches without a usable label (no page, no label, or a municipality-only label) were reviewed by hand against name, description, neighbours and coordinates.

`scripts/assign-zones.ts` writes `zone` into `beaches.json` (`unresolved` first, then `manual`, then the label). It fails on an ITREM label that `itremLabels` does not list.

## English translations

Spanish is the source language of every data file. English copy lives in `data/translations/en/`, one file per translated source file, keyed by the id of the source record:

```typescript
// data/translations/en/beaches.json
type BeachTranslations = Record<
  string, // beach `code`
  {
    sourceHash: string // Hash of the Spanish texts this entry was translated from
    description: string // Same markdown structure as the Spanish text; tip paragraph starts with **Tip:**
    access: string
  }
>
```

Other files follow the same shape, `{ [id]: { sourceHash, ...translated fields } }`, with only the fields that hold prose. `scripts/translation-sources.ts` lists every translation file and which Spanish fields each entry is translated from.

| File                       | Entry ids                                 | Translated fields                                                                      |
| -------------------------- | ----------------------------------------- | -------------------------------------------------------------------------------------- |
| `beaches.json`             | beach `code`                              | `description`, `access`                                                                |
| `access-restrictions.json` | beach `code`                              | `summary`, `shuttle`, `sourceLabel`, `shuttleSourceLabel`                              |
| `accessibility.json`       | beach `code`                              | `category`, `hours` (stored display-ready)                                             |
| `lifeguard-seasons.json`   | `_meta`                                   | `sourceLabel`; period dates are translated by rule                                     |
| `marine-reserves.json`     | reserve id                                | `summary`, `integralZone`, `diving`, `note`, `sourceLabels`; the name stays in Spanish |
| `smoke-free-beaches.json`  | beach `code`                              | `stretch`                                                                              |
| `train-access.json`        | `_meta`                                   | `line`, `mapLabel`, `timetableLabel`                                                   |
| `stay-bases.json`          | base `id`                                 | `name`, `summary`                                                                      |
| `gr92.json`                | `_meta`, `stage-<number>`, `beach-<code>` | `source`, `lengthText`, `start`, `end`; stage `route`; beach `note`                    |
| `municipality-facts.json`  | `_meta`, `summerHealth/<ineCode>/<name>`  | source lines and notes; health point `name`, `detail`                                  |
| `mar-menor-report.json`    | `_meta`                                   | `publisher`, `period`, `conclusion` (not the title)                                    |

An entry with the id `_meta` holds file-level texts (source labels, notes) that belong to no single record. `protected-areas.json` and `marinas.json` have no overlay: their names are proper names and the protection figures are translated in code.

Rules:

- `sourceHash` is written by `pnpm check:translations --write-hashes`, never by hand. It is the first 12 hex characters of the SHA-256 of the entry's Spanish source texts.
- `pnpm test` fails (`src/lib/translations.test.ts`) when a source record has no English entry (`missing`), when its Spanish text changed after the translation (`outdated`), or when an English entry has no source record (`orphan`). Beach texts must also keep the same number of bold spans, paragraphs, list items and links as the Spanish.
- Beach names, municipality and zone names, and other place names are not translated. Catalog names (tags, services, activities, seas) and the closed set of `soilType` values are translated in `src/i18n/messages/catalog.ts`, checked against the data by `src/lib/db-data/localize.test.ts`.
- Translation files are not migrated to the database. They are bundled with the Worker, so a translation edit ships with the next deploy.

## Database Schema

The database (Turso/libSQL via Drizzle ORM) mirrors the JSON data with proper relational structure. Defined in `src/db/schema.ts`.

### Entity Tables

| Table            | PK          | Key Columns                                                                                                                         | Notes    |
| ---------------- | ----------- | ----------------------------------------------------------------------------------------------------------------------------------- | -------- |
| `municipalities` | `id` (int)  | `name`, `ine_code`                                                                                                                  | 8 rows   |
| `seas`           | `id` (int)  | `name`, `jellyfish_risk`                                                                                                            | 2 rows   |
| `services`       | `id` (int)  | `service_id` (unique), `name`, `icon`                                                                                               | 9 rows   |
| `activities`     | `id` (int)  | `activity_id` (unique), `name`, `icon`                                                                                              | 10 rows  |
| `tags`           | `id` (int)  | `tag_id` (unique), `name`                                                                                                           | 17 rows  |
| `beaches`        | `id` (auto) | `code` (unique), `name`, FK `municipality_id`, FK `sea_id`, `picture_quality_score` (nullable int), `zone` (nullable text, zone id) | 193 rows |

### Junction Tables

| Table              | FKs                                              | Notes                   |
| ------------------ | ------------------------------------------------ | ----------------------- |
| `beach_services`   | `beach_id` → beaches, `service_id` → services    | Cascade delete on beach |
| `beach_activities` | `beach_id` → beaches, `activity_id` → activities | Cascade delete on beach |
| `beach_tags`       | `beach_id` → beaches, `tag_id` → tags            | Cascade delete on beach |

### Key Differences from JSON

| Aspect        | JSON                                         | Database                                                                                |
| ------------- | -------------------------------------------- | --------------------------------------------------------------------------------------- |
| References    | Array indices (e.g., `municipality: 3`)      | Foreign keys (`municipality_id`)                                                        |
| Many-to-many  | Integer arrays (e.g., `services: [0, 2, 5]`) | Junction tables                                                                         |
| Array fields  | Native arrays                                | JSON TEXT columns (`nearby`, `seoKeywords`, `certifications`, `bestSeason`, `pictures`) |
| Object fields | Native objects                               | JSON TEXT column `water_quality_source` (`waterQualitySource`)                          |
| Coordinates   | `[lat, lng]` tuple                           | Separate `latitude`/`longitude` REAL columns                                            |

## JSON Relationships

```
municipalities.json (8 elements)
        ↓
        └─→ beaches.json[].municipality (index 0-7)

seas.json (2 elements)
        ↓
        └─→ beaches.json[].sea (index 0-1)

activities.json (10 elements)
        ↓
        └─→ beaches.json[].activities (array of indices 0-9)

services.json (10 elements)
        ↓
        └─→ beaches.json[].services (array of indices 0-9)

tags.json (17 elements)
        ↓
        └─→ beaches.json[].tags (array of indices 0-16)

beaches.json[].nearby (array of codes)
        ↓
        └─→ References to other beaches.json[].code
```

### Database Relationships

```
municipalities ──< beaches (municipality_id FK)
seas ──< beaches (sea_id FK)
beaches ──< beach_services >── services
beaches ──< beach_activities >── activities
beaches ──< beach_tags >── tags
```

## Validation Rules

### Coordinates

- Latitude: 37.37 - 37.9 (Murcia region bounds)
- Longitude: -1.7 - -0.6 (Murcia region bounds)
- Format: `[latitude, longitude]` (NOT `[lng, lat]`)

### URLs

- Must start with `http://` or `https://`
- HTTPS preferred
- Verify accessibility before adding

### Phone Numbers

- Spanish format with spaces: `968 47 37 07`
- Emergency suffix allowed: `/112`

### Images

- `pictures`: Array of filenames (not full URLs). `pictures[0]` is the cover used by the hero, cards and social image
- `pictureQualityScore`: Optional 0–3. **0** = no `pictures` entries; **1** = entries exist but no usable raster on disk or best short side under 600; **2** = short side under 1200; **3** = short side 1200+. Regenerate with `pnpm score:picture-quality`.
- To drop sub-threshold files from `pictures` arrays (and optionally from disk), run `pnpm run prune:small-pictures -- --dry-run` then without `--dry-run`; use `--delete-files` only after checking the dry-run output.
- Base URL: `https://www.turismoregiondemurcia.es/webs/murciaturistica/fotos/1/playas/`
- Minimum size: 640x480 pixels

### Required Fields

`validate-beaches.js` rejects a beach when any of these is missing, `null` or an empty string: `code`, `name`, `municipality`, `sea`, `coordinates`, `soilType`, `nudist`, `promenade`, `anchorageZone`, `dogFriendly`, `lifeguard`, `description`, `access`, `nearby`, `orientation`, `instagramHashtag`. Their database columns are `NOT NULL`, so `migrate-to-database.ts` would throw after clearing every table. `false` is a valid value for the boolean fields.

### Enumerated Fields

| Field              | Type  | Allowed values                         |
| ------------------ | ----- | -------------------------------------- |
| `accessDifficulty` | Value | `easy`, `moderate`, `hard`             |
| `occupancyLevel`   | Value | `low`, `medium`, `high`                |
| `bestSeason`       | Array | `spring`, `summer`, `autumn`, `winter` |
| `certifications`   | Array | `blue-flag`, `q-quality`, `ecoplayas`  |

All four are optional: leave the field out when the value is unknown (`null` is rejected). `validate-beaches.js` rejects any other value, and a `bestSeason` or `certifications` that is not an array. The filters match exact values, so a typo would hide the beach from every option. When adding a value, update this table, the `Beach` type and the validator together.

### Codes

| Field           | Format                        | Example     |
| --------------- | ----------------------------- | ----------- |
| `code`          | Unique string                 | `"575"`     |
| `aemetId`       | 7-digit, starts with "30"     | `"3001610"` |
| Municipality ID | 5-digit INE, starts with "30" | `"30016"`   |

### Text Fields

| Field         | Language | Constraints                                                                                                                                                                                                                                                                                 |
| ------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `name`        | Spanish  | May include "Cala", "Playa" prefix                                                                                                                                                                                                                                                          |
| `description` | Spanish  | 2-3 sentences plus optional tip. Markdown subset: paragraphs separated by a blank line, `**bold**`, and a final `**Consejo:**` paragraph rendered as a callout. Every `**` must be paired, and a stated length must match the page's display length (both checked by `validate-beaches.js`) |
| `access`      | Spanish  | Directions only (see `docs/business-rules.md`). Same markdown subset as `description`, plus `- ` bullet lists and `[text](https://…)` links. Links must use https, and `* ` bullets or `#` headings are rejected (both checked by `validate-beaches.js`)                                    |
| `soilType`    | Spanish  | Descriptive, one of 25 canonical values. Sand follows `Arena <grain>[ y <colour or mix>]` with the grain first (`Arena fina y blanca`, never `Arena blanca y fina`); other materials are `Bolos`, `Grava`, `Roca`, `Piedras y roca`, their mixes, or `Sin determinar`                       |

### References

- `municipality`: Integer index 0-7 into `municipalities.json`
- `sea`: Integer index 0-1 into `seas.json`
- `activities`: Array of valid indices 0-9 into `activities.json`
- `services`: Array of valid indices 0-9 into `services.json`. `umbrellas` (4) and `sunbeds` (5) are unverified: add them only when the beach text mentions sombrillas or hamacas
- `tags`: Array of valid indices 0-16 into `tags.json`
- `nearby`: Array of valid beach `code` values

`validate-beaches.js` enforces the `activities`, `services` and `tags` rules: each must be an array (empty is allowed), and every entry must be an integer index within the length of its JSON file. `migrate-to-database.ts` would otherwise drop an unknown index silently and crash on a missing array after clearing every table. It also rejects a `municipality` or `sea` that is not an integer index within `municipalities.json` or `seas.json` (a string such as `"0"` or a fraction such as `0.5`), which would make `migrate-to-database.ts` throw after clearing every table.

- `zone`: A zone id from `zones.json` whose `municipalities` include the beach's municipality. Required unless the code is in `zones.json` `unresolved`, which forbids it

## Editing Guidelines

1. **`description` and `access` are hand-edited copy** - edit them directly, following the guidelines in `docs/business-rules.md`. No script rewrites them
2. **Preserve JSON formatting** - 2 spaces indentation, no trailing commas
3. **Keep arrays sorted** by `code` field when adding new beaches
4. **Update `nearby` arrays** when adding/removing beaches
5. **Verify coordinates** using mapping tools before adding
