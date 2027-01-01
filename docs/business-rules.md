# Business Rules

This document describes the business logic and data processing rules for the project.

## Scripts Reference

Scripts that exist in `scripts/` and require periodic execution:

| Script                         | Purpose                                                                   | Frequency                            |
| ------------------------------ | ------------------------------------------------------------------------- | ------------------------------------ |
| `add-certifications.js`        | Update Blue Flag, Q Quality, Ecoplayas certifications                     | Annual (spring)                      |
| `add-lifeguard-info.js`        | Update COPLA lifeguard data                                               | Seasonal (pre-summer)                |
| `add-bathing-water-quality.ts` | Set official EU bathing-water class from EEA / NÁYADE sampling points     | Annual (after EEA release, ~June)    |
| `sea-temperature-normals.py`   | Monthly sea temperature normals from Copernicus Marine                    | Only when the period or product changes |
| `fetch-climate-normals.ts`     | Monthly air climate normals from AEMET for the coastal stations           | Only when AEMET publishes a new period |
| `assign-zones.ts`              | Set `zone` from ITREM locality labels and the curation in `zones.json`    | After adding beaches or zone edits   |
| `validate-beaches.js`          | Validate all beach data integrity                                         | Every CI run (enforced)              |
| `migrate-to-database.ts`       | Migrate JSON data to SQLite/Turso                                         | Once (or after JSON changes)         |
| `validate-migration.ts`        | Validate database matches JSON source                                     | After migration                      |
| `sync-pictures-to-r2.sh`       | Mirror `public/pictures/` to the R2 bucket serving `img.playasmurcia.com` | After picture changes, before deploy |

## Slugs

Beach and municipality slugs come from `nameToSlug` in `src/lib/slugs.ts`: lowercase, accents removed, parentheses and periods dropped, whitespace collapsed to `-`. Beach slugs must stay unique (covered by `src/lib/slugs.test.ts`).

Slug rule: a beach slug is `nameToSlug(name)`, except that beaches sharing a name with a beach in another municipality get a municipality suffix. The beach already served at the bare slug keeps it (that URL is indexed); only the other one is qualified. `beachToSlug` takes the beach (it needs `code`) and reads the qualified list `MUNICIPALITY_QUALIFIED_BEACHES` in `src/lib/slugs.ts`: 586 `playa-amarilla-mazarron`, 693 `playa-de-levante-aguilas`, 596 `playa-de-poniente-aguilas`, 627 `playa-larga-cartagena`, 6703 `playa-parazuelos-lorca`. Add a code there whenever a new beach reuses an existing name; `src/lib/slugs.test.ts` fails on any duplicate slug.

Renaming a beach, or changing the slug rules, changes its URL. Names containing `(` `)` or `.` used to produce slugs with those characters; `/playas/$slug` 301-redirects those retired slugs to the current one (`getRenamedBeachSlug`, derived from the DB at runtime). Retired slugs that cannot be derived from the current name live in `RETIRED_SLUG_REDIRECTS` in `src/lib/slugs.ts` (today: `cala-mijo.-(cueva-de-las-palomas)`).

## Beach Orientation

Orientation was calculated based on coordinates:

| Condition                              | Orientation |
| -------------------------------------- | ----------- |
| Mar Menor (sea=1) + longitude > -0.75  | west        |
| Mar Menor (sea=1) + longitude <= -0.75 | east        |
| Mar Mediterráneo + latitude > 37.65    | southeast   |
| Mar Mediterráneo + latitude > 37.55    | east        |
| Mar Mediterráneo + latitude <= 37.55   | southeast   |

## Beach Coordinates

`coordinates` drive the map pin and the "Cómo llegar" destination, so they must sit on the beach. On 2026-11-07, 73 of 193 points that were in the water or inland were moved onto the sand after checking satellite imagery (Esri World Imagery, a mosaic of mixed dates). Moves are good to roughly 10-20 m. A long beach keeps one point near its middle.

Unresolved, and left unchanged: Playa de El Palomarico (open sea, no coast within 700 m), Playa de Percheles (among greenhouses), Playa del Vivero (in housing, shore unclear) and Playa de Calabarrilla (cliff slope).

## Beach Forecast

`fetchBeachForecast` (`src/lib/beach-forecast.ts`) is the one forecast of a beach. The page, its markdown and the `get_beach_weather` WebMCP tool all read it, so they cannot disagree.

- With an `aemetId`, AEMET wins what it publishes (sky, maximum, UV, sea) and Open-Meteo fills what it lacks (minimum, rain, wind). Days AEMET does not cover come from Open-Meteo. See `mergeForecastDays`.
- `observedAt` is the Madrid time Open-Meteo stamped on the observation, shown as "Datos de las HH:MM". It is the data's time, not the fetch time.
- The Mar Menor carries no wave data at all, AEMET's included.

## Flag States

`getBeachStatus` returns `null` when the 112 has no entry for a beach and throws when the feed fails, so the page can tell them apart.

| State                           | Page                                                              |
| ------------------------------- | ----------------------------------------------------------------- |
| Red flag or closure, in season  | Alert first in the rail. A closure demotes the directions button  |
| Other flag, in season           | Card under the forecast                                           |
| No entry, June to September     | "El 112 no publica bandera para esta playa."                      |
| Feed failure, June to September | "No hemos podido consultar la bandera", with a link to the source |
| Off season                      | "Bandera del 112: se publica de junio a septiembre."              |

## Shore Bearing

`shoreBearing` is the compass bearing (integer degrees, 0 = north, 90 = east) that the beach faces seaward. It is a separate, finer field than `orientation`.

Derivation (one-off, the script was removed after use):

1. For each beach, fetch OpenStreetMap `natural=coastline` ways within 300 m of its coordinates from the Overpass API, widening to 1 km and then 3 km when none are found
2. OSM coastline ways run with land on the left and sea on the right, so each segment's seaward normal is its bearing + 90°
3. Average the normals of the segments within 250 m of the nearest coastline point, weighted by segment length
4. Review beaches whose bearing differs from `orientation` by more than 90° or whose nearest coastline is more than 300 m away, and fix them by hand

New beaches need a hand-set `shoreBearing`; `node scripts/validate-beaches.js` fails without one.

`orientation` and `shoreBearing` must agree on the open sea. On 2026-11-07, 30 open-sea beaches that differed by 90° or more had `orientation` reset to the 8-point bin of `shoreBearing`, after satellite checks of the doubtful ones. Most were south-facing beaches stored as `east`.

On the Mar Menor the opposite holds: `shoreBearing` is unreliable, because the nearest OSM coastline on La Manga is often the Mediterranean side (9 beaches disagree with `orientation` by 90° or more). `orientation` stays authoritative there, and the page passes no `shoreBearing` for the lagoon, so these values reach no one.

The forecast shows live waves as "Oleaje hoy" and says whether they arrive head-on ("Llega de frente a la playa" / "No llega de frente a la playa") from `getWaveExposure`. The stored `waves` value reads "Oleaje habitual", and `SIN DETERMINAR` is hidden. The Mar Menor shows no wave data.

## Sunset Tag and Sun Times

The `puesta-sol` tag is derived, not editorial. A beach gets it when the summer sun sets within 65° of its `shoreBearing`: the mean sunset azimuth over June–August at 37.7° N is 295° (300° in late June, 289° in late August), so bearings from 230° through north to 0° qualify. Beyond 65° the shoreline or a headland sits between the visitor and the setting sun.

- Derive with `pnpm tsx scripts/derive-sunset-tag.ts` after adding beaches or changing `shoreBearing`, then migrate. `node scripts/validate-beaches.js` fails when a tag disagrees with the rule
- On 2026-11-08 eight Mar Menor beaches of La Manga (527, 539, 540, 542, 543, 564, 669, 674) had an OSM-derived bearing under 180°, i.e. facing the Mediterranean side of the strip; the OSM coastline search cannot tell the two shores apart there. Their `shoreBearing` was set by hand to 280°, the lagoon-side normal of the strip. The validator rejects any Mar Menor beach in zone `la-manga` with a bearing under 180°
- Sunrise and sunset shown on the beach page come from `getSunTimes` in `src/lib/sun-times.ts` (NOAA solar calculator, about a minute of accuracy) for today's Europe/Madrid calendar day. No external API

## Bathing-Water Quality

`waterQuality` is the official EU class (Directive 2006/7/EC) of a sampling point, never an estimate. `pnpm tsx scripts/add-bathing-water-quality.ts` sets it:

1. List the EEA ArcGIS services under `water.discomap.eea.europa.eu/arcgis/rest/services/BathingWater` and take the highest `BathingWater_Dyna_WM_<year>` as the season
2. Fetch the `Bathing water quality (point)` layer for Spanish points whose `bathingWaterIdentifier` starts with `ES620` (Región de Murcia). The EEA republishes the NÁYADE data of the Ministerio de Sanidad, and `bwProfileLink` is the NÁYADE profile of the point
3. Give each beach the class of the nearest point with `Excellent`, `Good`, `Sufficient` or `Poor` within `MAX_SAMPLING_POINT_DISTANCE_M` (500 m, `src/lib/bathing-water-quality.ts`). `Not classified` points are skipped
4. Beaches without such a point lose `waterQuality` and `waterQualitySource`; the page then shows no class

The 500 m limit is a trade-off: beach coordinates can be hundreds of metres from the sand, so a tighter limit drops real matches (Los Nietos is 544 m from its own point), while beyond about 600 m the nearest point increasingly belongs to another beach (Playa Negra to El Alamillo at 656 m). Border points from Alicante (`ES521`) and Almería (`ES611`) are ignored.

The beach page shows the class with "Clasificación oficial UE, temporada <season>. Fuente: EEA / NÁYADE (Ministerio de Sanidad)", linked to `profileUrl`.

Run it once a year after the EEA publishes the new season (around June), review the counts it prints, then migrate.

## Beach Zones

`zone` places a beach in a locality or tourism area inside (or, for La Manga del Mar Menor, across) municipalities. `pnpm tsx scripts/assign-zones.ts` resolves it per beach code, in this order:

1. `unresolved` in `data/zones.json`: no zone. Each entry says why (for example, ITREM says La Manga but the beach is on the mainland shore)
2. `manual`: the hand-picked zone, with its reason. It fills gaps (no ITREM page, no label, or a label that only names the municipality) and overrides labels that lump places together, such as Calblanque beaches labelled `LA MANGA DEL MAR MENOR`
3. Otherwise the zone that `itremLabels` gives the beach's ITREM label

An ITREM label missing from `itremLabels` stops the script: a new label needs a curation decision, never a default. The municipality page groups its beaches into one section per zone, in the coastal order of the zone list, with unresolved beaches last under "Otras playas". It skips grouping when all its beaches would fall into one section (La Unión). The beach page shows "Zone · Municipality" under the name, or only the municipality when the zone has the same name (Los Alcázares, Águilas). Details and sources: [data-schema.md](./data-schema.md#zones).

## Weather: AEMET and Open-Meteo

v3 uses **two** weather sources:

1. **AEMET** — official beach forecast where the beach has `aemetId` (detail page widget).
2. **Open-Meteo** — latitude/longitude-based current conditions and forecasts where AEMET is not used or to supplement list cards and non-AEMET beaches.

So weather is **not** limited to beaches with `aemetId`; those codes only gate the **AEMET** widget.

### AEMET: ID assignment

- Source: https://www.aemet.es/documentos/es/eltiempo/prediccion/playas/Playas_codigos.csv
- Format: 7-digit code starting with "30" (Murcia province)
- Coverage: AEMET publishes 30 forecast points for the Región de Murcia. 126 of 193 beaches carry an `aemetId` (64 before 2026-11-08, when TSK-138 assigned the nearest point to 62 more beaches by coordinates)
- A beach only gets an `aemetId` when the nearest AEMET point is within 2.37 km; otherwise the widget falls back to coordinates (Open-Meteo). Assignment is by distance to the catalogue coordinates, never by name alone; the same point serves several neighbouring beaches
- Decision (TSK-124): 585 Playa de Las Salinas (Los Alcázares) keeps no `aemetId`. Its nearest point, Punta Calera (3090202), is 2.4 km away, just over the cutoff, and a forecast point that far away would not describe this beach better than coordinate-based data
- Known mismatch (TSK-124): 561 Playa El Arenal coordinates (37.7133, -0.7399) match its stated Gran Vía km 7.9-10 range, while AEMET's "El Arenal" point (3003526) sits at 37.6922, -0.7361, 2.4 km south around km 6.5-7. The beach coordinates are kept and the AEMET point is treated as the offset one

### Same-name beaches

- 627 and 515 "Playa Larga" (Calblanque) had identical coordinates and access text; 515 was removed (TSK-124). Both shared the slug `playa-larga`, so the public URL is unchanged and needs no redirect. 5907 "Playa Larga" (Lorca) keeps `playa-larga`; 627 is `playa-larga-cartagena` (see the slug rule above)
- 633 (Mazarrón) and 6703 (Lorca) "Playa Parazuelos" are kept as distinct entries: both appear in their own municipality's official beach list, but no official source gives the border line, so merging is not supported. 633 keeps `playa-parazuelos`; 6703 is `playa-parazuelos-lorca` (see the slug rule above)

### AEMET: API usage

- Endpoint: `GET /api/prediccion/especifica/playa/{aemetId}`
- Response: the first call returns a `datos` URL; that URL returns the forecast in ISO-8859-15, so it is decoded with the charset from `Content-Type`
- Data: three days of sky, wind and wave descriptions (morning `f1`/`descripcion1`, afternoon `f2`/`descripcion2`), maximum temperature, water temperature and UV (`valor1`). There is no minimum temperature, and wind is qualitative only (no km/h or direction), so current wind comes from Open-Meteo
- Day rule: AEMET has no full-day value, so `getDayDescription` uses the morning description and falls back to the afternoon one
- Past days: `fecha` is `YYYYMMDD`. The payload can still start with yesterday, so `dropPastDays` removes days before today in Europe/Madrid. If no day remains, the widget falls back to Open-Meteo
- Forecast length: AEMET covers about three days, so `appendLaterDays` fills the later days from Open-Meteo and the widget credits both sources. AEMET days keep their own values and therefore show no minimum or rain probability
- Water temperature: the Marine value is preferred; AEMET `tAgua` for today is the fallback. A null or non-finite Marine `sea_surface_temperature` counts as missing, so the fallback applies instead of showing 0 °C
- Caching: short TTL via `src/lib/edge-cache.ts` in production (see architecture)

### Open-Meteo

- Used for coordinate-based current weather (e.g. beach cards) and detail when AEMET is unavailable
- Cached like other external HTTP calls at the edge where configured
- A missing or `null` forecast reading is never shown as 0 (`fetchOpenMeteoForecast`). A day without temperature, wind speed, wind direction or UV is dropped; a day without rain probability keeps the rest and shows no rain figure. One missing reading in `current` drops the whole block and its `observedAt`, because its readers show every field
- Card weather (temperature, icon, wind) is cached per rounded coordinate (2 decimals) in one shared edge-cache record with the fetch time of each reading; every caller applies its own TTL (2 h cards, 30 min coast strip). One record keeps each request at 1 Cache API read and at most 1 write, under the Workers per-request cap (50 calls on Free). Overlapping code sets share readings and only coordinates missing from the cache are requested upstream, in chunks of 50 with a 2 s timeout each. A cold listing still makes one batched call per 50 coordinates. A failed or timed-out chunk is skipped and its coordinates are not cached, so the next request retries them
- Listings never wait for weather or flags: the client loads both after mount (`useCardWeather`, `useCardFlags`) and cards render without them until they arrive
- Weather server functions take beach codes only. Coordinates and `aemetId` come from the DB (`getBeachWeatherTargets`), so callers cannot choose what is cached under a beach code or which upstream URL is requested
- Card flags come from one cached 112 COPLA fetch; stale entries (older than 2 days, dated more than 1 day ahead, or with an unreadable date) and "SIN BANDERA" are not shown; "PLAYA CERRADA" (the feed reports closures in the flag field) is shown as "Playa cerrada" on both the cards and the detail widget
- Homepage "Hoy en la costa" key of the coast chart (`src/lib/coast-today.ts`, `useCoastToday`, drawn by `CoastTodayStrip` inside the municipality section): client-loaded after mount because the HTML is edge cached for an hour. Weather comes from Open-Meteo at fixed reference beaches per sea (`CoastSeas`, 3 Mar Menor, 5 Mediterráneo; 30 min edge cache) and shows as temperature and wind ranges, with a sky glyph only when all points agree. Flag counts use `getTodayBeachFlags`, which keeps only entries dated today in Europe/Madrid, stricter than the 2-day card rule. The time shown is the upstream reading (`current.time`) or the newest matched `hora`. The strip reserves flag lines only from June to September (`isFlagSeason`), and in-browser agents get the same facts from the `get_coast_today` WebMCP tool. `buildCoastToday` also returns `beachFlags` (today's flag per beach code, absent when none was published), which colours the chart dots; the WebMCP tool leaves it out. No ranking or recommendation is derived. Live facts are not in the `Accept: text/markdown` output, same as card pills
- A beach gets the COPLA entry of its municipality whose name contains (or is contained in) the site name, first match wins. When none does, the feed's segment entries are used: the text in parentheses ("BOLNUEVO (CENTRO)", "BARNUEVO (LIMA 1)") and a trailing I/II/III are dropped from the feed name, the leading "Playa", "de"/"del" and article are dropped from both names, and the remaining names must be equal. The text in parentheses is never used as a name, since it often names another beach ("ISLAS MENORES (LEVANTE)")
- When a beach has several segments, the most severe flag wins: "PLAYA CERRADA" > "ROJA" > "AMARILLA" > "VERDE" > "SIN BANDERA"; ties keep feed order. Stale segments (same rule as card flags) are left out of the ranking while any sibling segment is current, so an old closure cannot hide a current flag; when every segment is stale the most severe one is kept and the detail widget shows it as off-season. The same applies to aliased feed names

### Waves (oleaje)

- The Open-Meteo Marine call used for sea temperature also requests `wave_height`, `wave_direction`, `wave_period`, `wind_wave_height` and `swell_wave_height` (current values, same 1 h edge cache). Wave fields are optional on the cached entry so entries written before they were added still render
- The detail weather widget shows an "Oleaje" row with the significant wave height (one decimal, metres), the wave direction and a level from `src/lib/wave-level.ts`: `bajo` below 0.5 m, `moderado` from 0.5 m to 1.25 m, `alto` from 1.25 m (Douglas sea scale boundaries)
- When the beach has `aemetId`, the AEMET `oleaje` description for the day (`getDayDescription`, morning first, then afternoon) replaces the computed level; the Marine height is still shown
- The Marine model is a ~5 km grid and describes open water, not a sheltered cove; the shore exposure label below adjusts for that
- Shore exposure: when the beach has `shoreBearing` and the Marine response has a wave direction, the Oleaje row appends `Expuesta` or `Resguardada` from `getWaveExposure` in `src/lib/wave-exposure.ts`. Open-Meteo `wave_direction` is the direction waves come from, so a beach is `expuesta` when that direction is within 90° of `shoreBearing` (wrapping around north) and `resguardada` otherwise. The label reflects the current open-sea state only and is hidden for Mar Menor beaches (`sea=1`), which the open-sea waves do not reach

## Explorer Filters and Sorting

- Need filters (`dogFriendly`, `lifeguard`, `childSafe`, `naturalShade`, `nudist`) are boolean and live in the URL as `true`; a beach with the field missing never matches an active filter
- `accessDifficulty` (`easy` | `moderate` | `hard`) and `occupancy` (`low` | `medium` | `high`) are multi-select; beaches with no value are excluded when active
- "Para hoy" group: `lifeguard`, `blueFlag` (`certifications` includes `blue-flag`) and `flagGreen`. `flagGreen` ("Bandera verde hoy") filters by today's green 112 flag from the live feed. It is offered and applied only once the feed has answered and at least one beach shows a green flag, so it never appears off season; a `flagGreen=true` URL is ignored until then (source or silence)
- Every filter option shows how many beaches would remain if it were selected (`countResultsWith` in `src/lib/beach-filters.ts`), and an unselected option with 0 is disabled. Options inside a group that widens the result (municipio, mar, acceso, ocupación) count that option alone; options that narrow it (servicios, actividades, ambiente, needs) are added to the current choice
- The panel has two top-level groups: "Para hoy" (bandera verde, socorrista, Bandera Azul) and "Cómo es la playa" (Acceso, Ocupación en verano, Necesidades, Municipio, Mar). Servicios, Actividades and Ambiente sit behind "Más filtros", which opens by itself when one of them is active. The help lines under Acceso and Ocupación restate `docs/data-schema.md`: access is how hard the beach is to reach, occupancy is a typical peak-summer day
- In Servicios, Actividades and Ambiente an unselected option that would leave every current result (count equals the result total) is hidden, since it filters nothing; a selected option always stays. A group with no visible option is not rendered
- "Cerca de mí" is only in the sort menu, not a filter chip
- Unselected options with 0 results stay focusable with `aria-disabled` so keyboard users can hear them; the number is part of the accessible name
- "Ambiente" is the `tags` group. Tags that repeat another option (Chiringuito, Nudista, Playa canina) are hidden from the list unless already selected; they still filter through Servicios and Necesidades. The Snorkel tag is shown: the Snorkel activity is unlisted (see [Activities](#activities)), so the tag is the snorkel filter
- Actividades offers only listed activities (see [Activities](#activities)); an unlisted one stays visible only while a stale URL has it selected
- When nothing matches, the empty state lists up to four filters whose removal brings beaches back, each with the resulting count (`src/features/explorer/empty-results.tsx`)
- "Cerca de mí" (`sort=cercania`) asks for browser geolocation only on click. The position stays in component state: it is never put in the URL, storage or sent to the server. Without a position the sort falls back to "Recomendados"
- Loading a URL with `sort=cercania` never raises a permission prompt: the position is read only if the browser already reports `granted`. Otherwise `sort` is removed from the URL
- Listing state lives in the URL. `/explorar`: filters, `sort`, `page`, `q`, `view=map`. `/municipios/:slug`: its chip filters, `sort`, `page`. `/colecciones/:slug`: `sort`, `page`. An out-of-range `page` shows the last page
- History: page, filter and sort changes add an entry, so Back steps through them. Search text and the list/map toggle replace the current entry
- Sort "Municipio" is alphabetical by name, ignoring accents. Search text ignores accents, `ñ` included, and treats repeated spaces as one
- `/explorar` ignores filter ids that are not in the catalogue, so a stale link cannot empty the list with a filter no chip can show

## Free-Text Search

- The homepage ask bar turns a sentence into explorer filters; it never returns beaches of its own. Every result is the explorer with chips the visitor can remove (`src/features/ask/`)
- The model may only pick names that exist in the catalog (municipality, sea, listed services, listed activities, tags) plus the need flags, `occupancy` and `accessDifficulty`. Anything else in its answer is dropped. It is told to prefer few, certain filters, because every filter narrows the result
- Words map to data fields by meaning, not by sound: "tranquila" is `occupancy: low` (few people), while the "Aguas tranquilas" tag is calm water; "accesible" and wheelchairs are the "Accesible" tag, while `accessDifficulty` is the walk or road to the beach
- A place inside a municipality resolves to that municipality (Bolnuevo → Mazarrón, Cabo de Palos → Cartagena). La Manga spans Cartagena and San Javier, so it sets none
- `query` (the explorer's name search) is only for a named beach. If it leaves no result and other filters exist, it is dropped
- The keyword rules answer instead of the model when the model is unavailable, fails, is rate-limited, returns no filter or returns filters that match no beach. With no known word, a text of up to three words becomes a name search and a longer one filters nothing
- The keyword rules leave out a negated wish ("sin rocas", "no parking"), because no filter can express the opposite. Crowds are the exception: "no concurrida", "poco concurrida" and "less crowded" set `occupancy: low`. A text with a negation never becomes a name search
- `/explorar?ask=…` shows the question back above the chips. Changing any filter removes it, because it no longer describes the selection
- Listing state on `/explorar` also includes `ask`

## Beach Notices: Smoke-Free Network and Summer Access

- **Smoke-free beaches** (`data/smoke-free-beaches.json`): membership of the regional Red de Playas sin Humo, shown under the description as a note. The network only *recommends* not smoking and enforcement depends on each municipal ordinance, so the copy never mentions fines. Where the list names a stretch (sports area, accessible spots) the note says so instead of covering the whole beach. The source page is undated; re-check it each spring against the Consejería de Salud press releases and update `verifiedOn`
- **Summer access restrictions** (`data/access-restrictions.json`): shown under the directions in "Cómo llegar" as an amber note that carries the year of the rule. Calblanque publishes a BORM order every spring (dates, hours, vehicle cap, shuttle); refresh it when the new order appears (usually late March) and update the shuttle line when the Comunidad announces the Calblanque 440 service (late June). Puntas de Calnegre has no vehicle ban, only an access-ordering service; Cuatro Calas got regional barriers in July 2026 without published dates. A rule missing for a beach shows nothing

## Accessibility Sheets and Assisted Bathing

ITREM publishes a FAMDIF field sheet per beach and season ("Accesibilidad" block, "* Datos referidos YYYY"). `scripts/fetch-beach-accessibility.ts` parses it into `data/accessibility.json`; the beach page shows it as the "Accesibilidad" section with the year, and the `assisted-bathing` service (index 9 of `data/services.json`) is set on every beach whose sheet says the staff bathe the visitor (`assistedBathing: 'staff'`). A chair loan that needs a companion (`'loan'`) is shown in the section but is not the service. The Accesibles collection includes the `accesible` tag, the `wheelchair-ramp` service and the `assisted-bathing` service. Refresh each summer after ITREM publishes the new sheets, then migrate (the service relation lives in the DB). The 2026 regional press list of 17 assisted-bathing beaches differs slightly from the sheets (the sheets also mark Barnuevo, La Azohía-El Cuartel and El Lastre); the sheets win because they are per beach.

### How the sheet is worded on the beach page

The sheet's free text is rewritten at render time by `src/lib/accessibility-format.ts`; `data/accessibility.json` keeps the source strings.

- **Season** (`formatAccessibilitySeason`): `Del 15/06/24 al 01/10/24` becomes "Del 15 de junio al 1 de octubre de 2024". When that year differs from the sheet year, the panel adds "Son las fechas de 2024: la ficha de 2026 no las actualiza". A string in another shape is shown unchanged
- **Hours** (`formatAccessibilityHours`): dates as "1 de julio", time ranges as `HH:MM–HH:MM` and one sentence per period, in the format of the lifeguard hours ("Del 1 de julio al 31 de agosto: 11:00–19:00"). Calendar-widget leftovers (weekday list, "Desde: … Hasta: …") are dropped; a period repeated right after itself is dropped, but the same period under two places is kept
- **Category** (`explainAccessibilityCategory`): one line under the FAMDIF category says what it means for a wheelchair user. The readings paraphrase section 1 of FAMDIF's "Plan regional de accesibilidad en las playas de la Región de Murcia" (summer 2026): *no accesible* (no access even with a companion), *no practicable* (obstacles, a companion is always needed), *practicable* (alone or with occasional help), *punto accesible* (alone, meets Orden TMA/851/2021), plus the equipment level and assisted bathing. A category that rates two zones of a beach gets a line that says so and points to the sheet

## Marinas and Marine Reserves

- `data/marinas.json` keeps the 19 real leisure ports from ITREM (the commercial port of Águilas, the CAR Infanta Cristina and the Autoridad Portuaria de Cartagena are excluded). "Cómo llegar" shows the nearest marina by straight-line distance when one lies within 15 km
- `data/marine-reserves.json` describes the Cabo de Palos-Islas Hormigas reserve at zone level (zone `cabo-de-palos`): area, integral zone and the diving authorisation rule (CARM procedure 1153 for inner waters, Secretaría General de Pesca for outer waters). The May 2026 extension announced by the Consejo de Gobierno is not reflected until its decree appears in the BORM

## Protected Areas

`scripts/fetch-protected-areas.ts` intersects each beach with the EEA Natura 2000 service (layer with both directives) and the CARM `SIG_LUP_SITES_CARM:ENP` WFS layer, using a 200 m buffer because shoreline coordinates often fall just seaward of a land polygon. PORN buffers ("Resto Ámbito PORN") and proposals are skipped, and a park that appears once per declaring act is kept once. The beach page separates the sea in front of the beach (marine-only sites listed in `src/lib/protected-areas.ts`: Franja Litoral Sumergida, Mar Menor, Tabarca-Cabo de Palos, Islotes Litorales, Valles submarinos, Cabo Roig, Fondos Marinos Levante Almeriense) from the land sites. Rerun when a new Natura 2000 release is published (yearly) or beaches are added.

## Beach Length and Width

Two lengths exist: `length` in `beaches.json` comes from OSM and inherits its coastline merges (several beaches share one way, so a 20 m cove can read 171 m), and `officialLength` in `data/beach-dimensions.json` is the figure ITREM publishes on each beach sheet, together with `officialWidth` (a range such as 20-35 m is kept as bounds). Decision 2026-11-09: the beach page shows the ITREM length and width, labelled "(ITREM)", and falls back to OSM when ITREM publishes none; the recommendation score uses the same rule through `getDisplayLength`. Since 2026-11-09 `mapBeachFromDB` applies that rule to `Beach.length` itself, so cards, the length sort and the WebMCP tools show the same figure as the page. OSM `length` is kept untouched as evidence. 96 of the 145 beaches with both values differ by more than 2x; the list is in RPT-080. Refresh with `pnpm tsx scripts/fetch-itrem-dimensions.ts` when ITREM updates its sheets.

## Municipality Facts

The municipality page shows a "Datos de <municipio>" panel above the beaches: population (INE, with its year), mean appraised value of free-market housing (with its quarter, the regional average and a note that it is neither a median nor a sale price), net income per person (INE ADRH, with its income year, the national average and the INE comparability caveat: from the 2023 edition the reference population comes from the Censo Anual, not the Fichero Precensal; the Atlas does not say the indicator switched to declared income), tourist homes (INE experimental statistic: homes, beds and share of the housing stock, with the reference month) the official tourist office, the fiestas declared of tourist interest (each with a badge for its level, Internacional, Nacional or Regional, and a link to the BOE or BORM issue that published the declaration; a municipality with none, such as Mazarrón, shows no block) and the urgent-care points of the last summer plan published by the Servicio Murciano de Salud (SUAP, UME, SVAE and ambulances, with the summer in the heading, each point's own dates when the note gives them, and the date the plan ends, so an out-of-season reader sees the list may not be in service). Each fact cites its source. A fact missing for a municipality is left out, never estimated; with no facts at all the panel is not rendered. Data, sources and refresh: [data-schema.md](./data-schema.md#municipality-facts). Refresh population and income each year after INE publishes (ADRH in October), appraised values each quarter, tourist housing twice a year (INE references May and November, published about a month later), and offices whenever a municipality site changes.

## When to Go

`/cuando-ir` shows one row per month, built by `buildMonthRows` (`src/lib/when-to-go.ts`). Every figure is a long-term mean or a count, never a forecast, and the page says so.

- **Air temperature**: mean daily maximum and minimum per station, from `data/climate-normals.json`, one column per station. Shown in whole degrees
- **Rain days and sun hours**: from the first station in the file (San Javier Aeropuerto), the only one with both. Each column header names the station
- **Water**: the Mediterranean normals of `data/sea-temperature-normals.json`. The Mar Menor has none, so the page links the IEO-CSIC report instead of giving a figure
- **Beaches with lifeguard**: `countLifeguardedBeachesByMonth` (`src/lib/lifeguard-season.ts`) counts the beaches with service on at least one day of the month. `lifeguardMonths` reads the months from the annex wording: a text with "al" between two months covers the whole range, otherwise only the months it names. A beach with two days of service in May therefore counts for May, which the footnote states
- **Easter**: periods that start with "Semana Santa" give no month, because Easter moves between March and April. The footnote gives their beach count apart
- **Seasons**: `summarizeSeason` gives the range of each figure across the season's months and stations. The sentence above each range is hand-written in `src/routes/cuando-ir.tsx` and must stay true to the table: recheck the four sentences when either normals file or the lifeguard annex changes. They do not say how crowded the coast is: no data file supports it
- **Key facts** (warmest water, driest and rainiest month, lifeguard peak) are computed, not written

## Where to Stay

`/donde-alojarse` compares places to base a stay, not accommodation: it has no outbound booking or affiliate links.

- A base is a group of zones in `data/stay-bases.json`. Every zone belongs to exactly one base, so every beach with a zone counts once
- `buildBaseProfile` (`src/lib/stay-bases.ts`) counts the beaches of the base, how many are in each sea and how many have a lifeguard period in the Plan COPLA annex
- The other counts (familiares, calas escondidas, tranquilas, accesibles, Bandera Azul, para perros) reuse the `filterFn` of the collection with that name, so a card and its collection page never disagree. A count of zero is not shown
- The train line appears when a beach of the base is in `data/train-access.json`, with the station and the distance from the nearest of those beaches. `sin-coche` in `goodFor` is only for bases with that line
- Tourist-housing beds come from `data/municipality-facts.json` and are stated per municipality, always with "en todo el municipio": a municipality such as Cartagena spans several bases
- "Para empezar" lists the three beaches of the base with the highest `recommendationScore`
- `summary` and `goodFor` are editorial. Keep them to geography and to what the counts and tags show; do not name hotels, prices or businesses, and do not state how crowded a place is in a given month: no data file supports it

## Sea Temperature Normals

`/colecciones/mar-mediterraneo` shows the mean sea surface temperature of each month ("Temperatura del mar por meses") from `data/sea-temperature-normals.json`.

- Source: Copernicus Marine product `SST_MED_SST_L4_REP_OBSERVATIONS_010_021` (doi 10.48670/moi-00173), a daily satellite analysis at 0.05°. Puertos del Estado publishes no such table
- Period: 1991–2020, the WMO standard reference period. The card always states the period and links the DOI with the attribution "E.U. Copernicus Marine Service Information", which the licence asks for
- Area: sea cells between the Almería border west of Águilas and the Alicante border at El Mojón that have land within 2 cells (about 10 km), so the value describes the water off the beaches and not the open sea. One figure is given for the whole coast
- Each month is the mean over the 30 years of that year's monthly mean, so every year weighs the same
- It is a climatological mean, not today's reading (the beach page shows that from Open-Meteo Marine or AEMET), and the card says so. The satellite measures open water, so sheltered shallows run warmer in summer
- The Mar Menor has no normals: the product masks the lagoon as land. Nothing is shown on `/colecciones/mar-menor`, and no Mediterranean value may be presented as the lagoon's

## Mar Menor Report Card

`/colecciones/mar-menor` shows, after the beaches, an "Estado del Mar Menor" card with the latest IEO-CSIC (BELICH) report: its date, the period covered, one sentence paraphrasing the report's conclusion and the link to the PDF. The site never states the lagoon's condition on its own authority and never presents the card as live data: it names the report date and the day the publications page was last checked. Refresh the copy with each new report ([development.md](./development.md)).

## GR-92 Trail

`/gr-92` publishes the GR-92 in the region as "casi 180 km" in 9 stages from El Mojón to Cala Cerrada, with each stage's distance, difficulty and time. Length and stages are cited to the ITREM guide, and the stage split is attributed to Natursport, as the guide does. The 163 km figure found elsewhere has no source and must not be used. A beach page shows a "Sendero GR-92" notice linking to `/gr-92` only when the guide names that beach or its locality as a stage point; the site does not infer which other beaches the trail passes.

## Train Access

Beach pages near the Los Nietos stations show an "En tren" note under the directions: the nearest station of Renfe Cercanías Cartagena line 1, the straight-line distance, the 15 stations, the journey time and the trains per direction by day type. Frequency is stated only as counted in the Renfe GTFS, with the dates the feed covers, and the note cites the Renfe map and the Renfe open-data timetable. Refresh with `scripts/cercanias-cartagena-timetable.ts` ([development.md](./development.md)).

## Municipality Order

Every municipality list (home, `/municipios`, header and footer navigation) is alphabetical by name, using `Intl.Collator('es')` through `sortMunicipalitiesAlphabetically` in `src/lib/nav-builders.ts`. Accented initials sort with their base letter (Águilas first). Decision 2026-11-07: the earlier north-to-south coast order was hard to scan. Zones inside one municipality keep their coastal order (`data/zones.json`); that is a separate rule.

## Content Guidelines

### Description Field

**Guidelines:**

- 2-3 sentences, about 30-55 words, Spanish, addressed to the visitor as "tú"
- Every claim must come from the beach's data fields (`soilType`, display length, `waves`, `sea`, `occupancyLevel`, `naturalShade`, `lifeguard`, `nudist`, `dogFriendly`, services) or from well-known local facts (protected areas, landmarks, villages)
- Lead with what sets the beach apart from its `nearby` neighbours, and add one practical tip when the data suggests it (water shoes on bolos, bring shade, arrive early)
- Don't repeat what the page already shows as badges or grids: name at most one or two services, and only when they are unexpected or decide the visit (a lifeguard at a small cala, no lifeguard on a busy beach)
- Mention waves only when they matter: Mediterranean side of La Manga vs. Mar Menor, entering the water over bolos, going with children
- Don't state a `length` that is shared by several beaches (OSM merges), Q de Calidad (list not re-verified), or name origins you can't verify
- A stated length must be the one the page shows (`getDisplayLength`: ITREM when published, else OSM): exact metres, or kilometres rounded to 0.1 as `formatBeachLength` prints them. Check the adjectives that lean on it ("pequeña", "corta", "apenas", "la más larga"). `validate-beaches.js` rejects figures within 15% of the OSM `length` that differ from the display length; distances ("a unos 4 kilómetros", "700 metros a pie") fall outside that window
- Markdown: bold 1-2 phrases per text, only the fact that sets the beach apart. Put a practical tip in a final `**Consejo:**` paragraph, only when the data supports one; don't invent tips to fill the slot. Meta tags and JSON-LD use the stripped plain text (`stripDescriptionMarkdown` in `src/lib/description-markdown.ts`)
- Avoid AI clichés: "te espera", "disfruta", "ideal para", "rincón", "paraíso", "joya", "remanso", "aguas cristalinas", closing with "en la Región de Murcia", and listing what a beach lacks unless it matters to the visitor

### English Copy

Every Spanish text with an English version must be kept in step with it: after editing a beach `description` or `access` (or any other translated field), update its entry in `data/translations/en/`, then run `pnpm check:translations --write-hashes`. The tests fail until you do.

- Translate the meaning faithfully: no added or dropped facts, every number, distance, road and time kept. Decimal commas become points (`2,9 km` → `2.9 km`) and thousands dots become commas (`1.850 metros` → `1,850 metres`)
- British spelling, plain guidebook prose addressed to the visitor as "you". The cliché list above applies in English too ("awaits you", "paradise", "gem", "crystal-clear", "ideal for", "enjoy")
- Keep the markdown structure: same paragraphs, list items, links and `**bold**` spans. `**Consejo:**` becomes `**Tip:**`; list labels become `**On foot:**`, `**By boat:**`, `**Parking:**`, `**Via the AP-7:**`, `**From X:**`
- Place names stay in Spanish with their accents: beach names (`Playa de…`, `Cala…`), towns, districts, parks, roads, "Mar Menor", "Costa Cálida"
- Fixed vocabulary: bolos → cobbles; grava → gravel; chiringuito → beach bar; socorrista → lifeguard; paseo marítimo → promenade; cala → cove; escarpines → water shoes; hamacas → sunloungers; sombrillas → parasols; lavapiés → foot shower; autopista → motorway; autovía → dual carriageway; vía rápida → expressway; urbanización → housing estate; pedanía → district

### Access vs Description Separation

The `access` field ("Cómo llegar") contains only directions:

| Include in `access`                              | Include in `description` |
| ------------------------------------------------ | ------------------------ |
| Roads, exits and kilometre points                | Beach atmosphere         |
| Paths, tracks and walks from a named start point | Natural beauty           |
| Boat-only or on-foot-only access                 | Facilities summary       |
| Parking details beyond yes/no (where, how)       | Tourist recommendations  |
| Seasonal restrictions (Calblanque summer access) | Nearby attractions       |

### Access Field Guidelines

`access` is hand-edited Spanish copy, rebuilt in 2026 from the official texts in the first data import (commit `1c65381`).

- Use the official text as the only source of facts. Add a claim only when a structured field supports it (coordinates, municipality, services). Don't add bus lines, walking times or path conditions that no source states
- Don't repeat what the page already shows: difficulty (practical-info card), parking and ramps as yes/no (services grid), the map link
- Format: a short intro paragraph with the key route in `**bold**`, then an optional `- **Label:** …` list (`A pie`, `En barco`, `Aparcamiento`, `Por la AP-7`…), then an optional `**Consejo:**` paragraph for warnings. Links only to official https sites
- Use `AP-7` for the motorway, even where the official text says `A-37` or `A-7`
- When the official text contradicts the coordinates (Los Nietos, Cala del Reventón), follow the coordinates and drop the contradicting claim

## Instagram Hashtags

Generated from beach name using this pattern:

1. Remove accents (á→a, é→e, etc.)
2. Remove special characters
3. Convert to CamelCase
4. Add # prefix

Example: "Cala Abierta" → "#CalaAbierta"

## Beach Certifications

Official certifications are assigned based on annual awards:

| Certification | Source                        | Update Frequency |
| ------------- | ----------------------------- | ---------------- |
| `blue-flag`   | ADEAC/FEE (banderaazul.org)   | Annual (spring)  |
| `q-quality`   | ICTE (calidadturisticahoy.es) | Annual           |
| `ecoplayas`   | ATEGRUS                       | Annual           |

**Murcia counts:**

- Blue Flag (2026): 35 beaches — 33 awards; the joint awards "Banco del Tabal-Calnegre" and "Bahía-La Reya" each cover two beaches in the dataset. Checked against the CARM 2026 list and Murcia Today, which names Las Delicias as Águilas' 10th beach (CARM counts 10 but names 9)
- Q de Calidad (2024 list, not re-verified for 2026): 37 beaches
- Ecoplayas: 3 beaches (Mazarrón only)

The Q de Calidad list in `scripts/add-certifications.js` is the 2024 list. The Oct 2026 audit (TSK-124) found only a press count for 2026 (50 Q flags across Murcia beaches and marinas) and no per-beach ICTE list, so the 2024 source year stays documented until one is published.

To check Blue Flag status: `beach.certifications?.includes('blue-flag')`

**Season year:** each list has one award year, not one per beach, because the script refreshes whole lists. The newest year on file stands for the current season: a list with an older year is labelled "Dato de {year}, la última lista consultada" instead of "Temporada {year}" (`isCertificationSeasonOld`). `BLUE_FLAG_SEASON` and `Q_QUALITY_SEASON` in `scripts/add-certifications.js` hold it. The script writes them to `data/certification-seasons.json`, and the beach page shows "Temporada YYYY" under each badge (`getCertificationSeasonYear` in `src/lib/certification-seasons.ts`). Ecoplayas has no verified award year, so it has no entry and its badge shows no year.

Script: `scripts/add-certifications.js` (run annually)

## Jellyfish Risk

Risk is assigned at sea level, not per beach:

| Sea              | Risk Level |
| ---------------- | ---------- |
| Mar Mediterráneo | low        |
| Mar Menor        | moderate   |

Stored in `seas.json`, referenced by beach via `sea` index.

## Data Enrichment Principles

### Minimize Duplication

Store shared data at the appropriate level:

- Per-sea data → `seas.json`
- Per-municipality data → `municipalities.json`
- Per-beach data → `beaches.json`

### Precompute Static Values

Calculate once and store (don't compute at runtime):

- Orientation (from coordinates)
- Instagram hashtags (from name)
- Nearby beaches (from coordinates)

## Best Season

Best visiting seasons are inferred using Ollama based on:

| Factor      | Impact                              |
| ----------- | ----------------------------------- |
| Orientation | South/southwest = more winter sun   |
| Sea         | Mar Menor = warmer in spring/autumn |
| Tags        | Sheltered calas = wind protection   |
| Services    | Urban beaches = year-round access   |

**Season distribution:**

- Most beaches: `["spring", "summer", "autumn"]`
- Sheltered south-facing: `["spring", "summer", "autumn", "winter"]`
- All beaches include summer

## Dog-Friendly Beaches

Official dog-friendly beaches are designated by municipal ordinances.

Data updated manually when municipal ordinances change. No recurring script.

The `dogFriendly` values were not re-verified against 2026 municipal ordinances (TSK-124 audit, Oct 2026): treat them as unverified until each municipality's current ordinance is checked.

## Lifeguard Service

Lifeguard data comes from the COPLA system (112 Región de Murcia).

Script: `scripts/add-lifeguard-info.js` (run seasonally)

### Lifeguard periods and hours

`data/lifeguard-seasons.json` holds the periods and daily hours of each lifeguard post from Anexo I ("Grupos de vigilancia y rescate en playas") of the yearly Plan COPLA operativo. The 2026 annex was approved by the Consejo de Gobierno on 4 June 2026 and modified on 24 June 2026; it is not published in the BORM and must be downloaded by hand (transparencia.carm.es or 112rmurcia.es, both behind a captcha).

- The annex is transcribed by hand each year: its layout differs per municipality (seasons in Águilas, San Javier, San Pedro del Pinatar and Los Alcázares; dates inside each "Servicio" line in Cartagena, Mazarrón, Lorca and La Unión). Update `year`, `approvedOn` and `verifiedOn` with the values
- A beach with several posts (Bolnuevo, El Rihuete, Las Delicias, the La Manga beaches of San Javier) gets the union of their periods, with the longest hours when posts overlap
- Left out: posts the site has no beach for (La Cabaña, El Corral-La Azohía, San Bruno), La Concha in Los Alcázares (assisted from Carrión with no stated hours), the mobile land and sea patrols of Lorca, and inland bathing sites
- The beach page shows the periods as "Socorrista en la temporada {year}" under "Antes de ir", with the source, only when `lifeguard` is `true`, so the two facts cannot contradict each other. That row replaces the yes/no row "Socorrista en temporada", which is shown only when there are no periods to list. The year stays in the label because the dates are those of that operativo, not a forecast for the next summer
- Known mismatch: the 2026 annex lists a July–August post at Playa de La Chapineta (code 580) while `lifeguard` is `false` there, so its periods are stored but not shown

## Occupancy Level

Typical crowd level is inferred from beach characteristics:

| Level  | Criteria                                                                                      |
| ------ | --------------------------------------------------------------------------------------------- |
| high   | Urban beaches, promenade, accessible tag, La Manga/Los Alcázares/San Pedro, 2+ certifications |
| low    | Wild/isolated/nudist tags, remote calas without lifeguard or services                         |
| medium | Everything else                                                                               |

**Distribution:** ~47% high, ~26% medium, ~26% low

Calculated once and stored in beach records. No recurring script.

The stored value describes a typical peak-summer day and drives the explorer filter, the occupancy sort and the "Playas poco masificadas" collection all year round; the beach page labels it "Ocupación en verano". Only the beach-card badge is seasonal (`seasonalOccupancy` in `src/lib/occupancy.ts`): stored value in July–August, `high` capped to `medium` in June and September, hidden the rest of the year.

## Activities

`data/activities.json` holds 10 activities, stored per beach in `beaches.json[].activities`. Four of them were assigned to nearly every beach when the data was generated, so they describe the coast, not a beach. They are **unlisted**: beach pages (Actividades block), the `/explorar` Actividades filter and the WebMCP beach summaries leave them out (`isListedActivity` in `src/lib/activities.ts`). The stored data is kept, so no migration is needed and the collection rules below still read it. The WebMCP `search_beaches` tool still accepts the four names as input, so an agent query never fails on them, but its examples name listed activities only.

Counts over 193 beaches when the decision was made (2026-11-14):

- **Natación** (193/193): unlisted. Every beach allows swimming; the item carries no information
- **Kayak** (193/193): unlisted. Applies everywhere, and no source says where kayak rental or launching is actually offered
- **Snorkel** (189/193): unlisted. No dataset in scope describes rocky bottoms or water clarity per beach. The sourced signals are the hand-picked `snorkel` tag (shown in Ambiente) and the "Para hacer snorkel" collection, which only trusts the activity on a Mediterranean beach tagged `rocosa` or `acantilados`
- **Pesca** (167/193): unlisted. No source for permitted fishing zones or bathing-season bans per beach is in scope
- **Paddle surf** (98/193), Buceo (13), Vóley playa (10), Windsurf (4), Kitesurf (4), Vela (2): listed. Each is on at most two thirds of the beaches

`src/lib/activities.test.ts` fails when a listed activity reaches more than two thirds of `data/beaches.json` or every beach, so a data change that makes an activity universal has to come with a new decision here. To list one of the four again, source it per beach first, then remove its id from `UnlistedActivityIds`.

## Collection Criteria

Collections are defined in `src/lib/collections.ts`. Two use stricter criteria because the underlying activity data lists them almost everywhere:

- **Para hacer snorkel**: `snorkel` tag, or the snorkeling activity on a Mediterranean beach tagged `rocosa` or `acantilados`
- **Deportes acuáticos**: sailing, windsurf, kitesurf or diving activity (kayak and paddle surf are too common to discriminate)

### Familiar tag and childSafe

`childSafe` is the safety signal and always wins over the family promise:

- A beach with `childSafe: false` never carries the `familiar` tag and its stored `metaDescription` (no longer rendered, see `getBeachSummary`) never says "familia", "familiar" or "ideal para familias". `scripts/validate-beaches.js` fails on either.
- The **Playas familiares** collection needs a lifeguard, `childSafe: true` and the `familiar` or `aguas-tranquilas` tag.
- `familiar` is not implied by `childSafe: true`: it is an editorial extra on top of it.
- Do not flip `childSafe` to resolve a contradiction unless the evidence shows it is wrong.

## Camping Nearby

Beaches within 3km of a verified campsite are flagged as `campingNearby: true`. 42 beaches (22%). Precomputed once and stored in beach records.

## Meta Descriptions

SEO meta descriptions (140-170 chars, Spanish, includes beach name + municipality + "Murcia" / "Costa Cálida"). Precomputed once with Ollama and stored in beach records. Hand-fix any that contradict `childSafe` (see Familiar tag and childSafe).

## SEO Keywords

5-10 lowercase keywords per beach (name, municipality, type, activities, characteristics). Precomputed once with Ollama and stored in beach records.

## Recommendation Score

A `recommendationScore` (0-1) is computed at runtime from internal beach data. Used as default sort order ("Recomendados") in explorer, municipality, and collection pages.

### Photo-first order

On municipality and collection pages the "Recomendados" order is photo-first: beaches with at least one picture come before beaches with none, and each group keeps its score order (`photoFirst` in `src/lib/beach-filters.ts`). The pages are grids of photo cards, so they must not open on placeholders. Other sort orders and the explorer are not changed. On municipality pages with zone sections the rule applies inside each zone.

### Covers

Collection cards, collection heroes and the base cards of `/donde-alojarse` take the first picture of one member beach.

- Automatic pick: best `pictureQualityScore`, then best `recommendationScore`. On `/colecciones` a beach covers one collection only, seas first (`assignCollectionCovers` in `src/lib/collection-covers.ts`)
- The score is automatic and sometimes rates a photo 3 that breaks the photo rule in `docs/ui-guidelines.md` (daylight, water and sand visible, no high-rise close-up). Two hand-edited overrides fix that:
  - `coverBeachCode` pins a beach as the cover of a collection (`src/lib/collections.ts`) or of a stay base (`data/stay-bases.json`). A pin that no longer names a member with a picture is ignored
  - `UNFIT_COVER_CODES` (`src/lib/collection-covers.ts`) lists beaches that never cover a collection
- A collection hero uses the cover when it is pinned or scores 3; otherwise the most recommended member with score 3; otherwise `hero-colecciones`

### Weights

| Factor         | Weight | Normalization                                 |
| -------------- | ------ | --------------------------------------------- |
| Services count | 30%    | `min(count/8, 1)`                             |
| Length         | 15%    | `min(length/1000, 1)`, default 0.3 if unknown; ITREM length when published, else OSM (see Beach Length and Width) |
| Photo quality  | 10%    | `score/3` (0-3 scale)                         |
| Accessibility  | 15%    | easy=1, moderate=0.6, hard=0.2, unknown=0.5   |
| Blue Flag      | 15%    | 1 if certified, 0 otherwise                   |
| Child-safe     | 10%    | 1 if true, 0 otherwise                        |
| Natural shade  | 5%     | 1 if true, 0 otherwise                        |

Beaches with missing data receive neutral defaults (not penalized).
