# Architecture

## Tech Stack

| Technology                    | Purpose                                                                                                                                      |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| **TanStack Start**            | Full-stack React framework                                                                                                                   |
| **TanStack Router**           | File-based routing                                                                                                                           |
| **Vite**                      | Build tool                                                                                                                                   |
| **Tailwind CSS v4**           | Styling                                                                                                                                      |
| **TypeScript**                | Language (strict mode)                                                                                                                       |
| **Oxlint**                    | Linting, type-aware ([`@jmlweb/oxlint-config-react`](https://www.npmjs.com/package/@jmlweb/oxlint-config-react))                             |
| **Oxfmt**                     | Formatting + Tailwind class sorting ([`@jmlweb/oxfmt-config-base`](https://www.npmjs.com/package/@jmlweb/oxfmt-config-base))                 |
| **Vitest**                    | Testing (extends [`@jmlweb/vitest-config`](https://www.npmjs.com/package/@jmlweb/vitest-config); coverage thresholds disabled for this repo) |
| **Testing Library**           | Component testing                                                                                                                            |
| **pnpm**                      | Package manager                                                                                                                              |
| **Turso (libSQL)**            | Edge database (runtime data)                                                                                                                 |
| **Drizzle ORM**               | Type-safe SQL                                                                                                                                |
| **Cloudflare Cache API**      | Durable edge caching for external API calls                                                                                                  |
| **Open-Meteo API**            | Coordinate-based weather (cards and detail when AEMET is unavailable)                                                                        |
| **AEMET Open Data**           | Official beach forecasts where `aemetId` is set                                                                                              |
| **112 COPLA (112rmurcia.es)** | Live beach flag color and sea state                                                                                                          |
| **Cloudflare Workers AI**     | Reads a free-text question as explorer filters (`AI` binding, `@cf/meta/llama-3.3-70b-instruct-fp8-fast`); see _Free-text search_            |
| **Cloudflare Web Analytics**  | Cookieless page views and Core Web Vitals (beacon script in the root route); see _Analytics_ in `docs/development.md`                        |
| **Leaflet + react-leaflet**   | Interactive maps on beach detail and the explorer (lazy-loaded, client-only); `leaflet.markercluster` groups explorer markers                |

## Current State

Development happens on `main`; every push deploys to www.playasmurcia.com. Route loaders use async database access via `src/lib/db-data.ts`.

| Layer                  | Status                                             | File(s)                                                           |
| ---------------------- | -------------------------------------------------- | ----------------------------------------------------------------- |
| Database schema        | Active                                             | `src/db/schema.ts`                                                |
| Database client        | Active — one client per request (see below)        | `src/db/client.ts`, `src/db/request-scope.ts`                     |
| Data access (async)    | **Active** — used by routes                        | `src/lib/db-data.ts`                                              |
| JSON source files      | **Source for migration** — edit then migrate to DB | `data/*.json`                                                     |
| Migration / validation | Ready                                              | `scripts/migrate-to-database.ts`, `scripts/validate-migration.ts` |

The Worker entry (`src/server.ts`) runs every request inside `runWithDbScope`, an `AsyncLocalStorage` scope. `getDb()` and the `db` proxy create the libSQL client on first use and reuse it for that request only. Never keep a client in module state on Workers: its concurrency limiter would run one request's queries in another request's context. Outside a scope, `getDb()` throws `DbScopeError` in every runtime, so scripts and tests open a scope too.

## Project Structure

```
playasmurcia/
├── src/
│   ├── routes/             # File-based routing
│   │   ├── __root.tsx
│   │   ├── index.tsx       # Home (/)
│   │   ├── $.tsx           # 404 for unmatched URLs
│   │   ├── explorar/       # Full beach explorer (/explorar)
│   │   ├── playas/$slug.tsx
│   │   ├── municipios/     # Index + $slug
│   │   └── colecciones/
│   ├── components/
│   │   ├── layout/         # Shell chrome (breadcrumb, page-hero, site-footer)
│   │   └── ui/             # Generic UI (icons, responsive-image, empty-state)
│   ├── features/
│   │   ├── beaches/        # Beach domain (cards, detail widgets, gallery, maps)
│   │   ├── ask/            # Free-text search: hero input, model prompt, keyword fallback, server fn
│   │   ├── home/           # Homepage sections (hero, municipalities with coast chart and its coast today key, featured grid, trip-planning links)
│   │   ├── collections/    # Single collection card (4:3 photo, title, description, count)
│   │   ├── explorer/       # Explorer-only UI (active filter chips, empty-results suggestions, map, geolocation)
│   │   ├── listing/        # Shared list/explorer (pagination, filters, chip filter bar, results summary, search, zone sections)
│   │   ├── municipalities/ # Reusable municipality card (photo, meta line, CTA)
│   │   ├── gr92/           # GR-92 page: stage strip drawn to scale, per-stage entries and stage beach rows
│   │   ├── planning/       # Guide pages as slide bands: band, disclosure, figure row, year chart, month table, season summary, need filter, stay-base band
│   │   └── webmcp/         # WebMCP tools for in-browser agents (server fns + hook)
│   ├── i18n/               # Locales, URL translation, locale context and message modules (see Internationalization)
│   ├── lib/
│   │   ├── activities.ts   # Which activities beach pages and filters list (TSK-193)
│   │   ├── db-data.ts      # Async loaders (primary)
│   │   ├── edge-cache.ts
│   │   ├── home-curation.ts # Curated featured beach codes and municipality cover photos
│   │   ├── html-cache.ts        # Rendered-HTML edge cache keyed by deploy version
│   │   ├── markdown-negotiation.ts  # `Accept: text/markdown` negotiation (HTMLRewriter glue)
│   │   ├── html-to-markdown.ts  # Event-driven `<main>` HTML → markdown converter
│   │   ├── webmcp.ts       # `document.modelContext` feature detection + tool registration
│   │   ├── aemet.ts
│   │   ├── forecast-days.ts   # Merges AEMET and Open-Meteo days
│   │   ├── open-meteo.ts   # Coordinate-based weather
│   │   ├── beach-status-112.ts  # 112 COPLA live flag/sea state
│   │   ├── beach-status-labels.ts  # Spanish flag and sea-state labels
│   │   ├── beach-facts.ts  # Display formatting for beach facts (wind, waves, length, phones)
│   │   ├── beach-summary.ts  # Meta and JSON-LD summary from the hand-edited description
│   │   ├── beach-conditions-markdown.ts  # Live conditions inserted into beach markdown
│   │   ├── beach-forecast.ts  # The one merged forecast for page, markdown and WebMCP
│   │   ├── beach-filters.ts     # Filter/sort pure functions
│   │   ├── canonical.ts    # Canonical URL / og:url helpers
│   │   ├── coast-chart.ts  # Projects beach coordinates into the homepage coast chart
│   │   ├── coast-summary.ts # Beach and municipality totals for the footer colophon
│   │   ├── geo.ts          # Haversine distance
│   │   ├── security-headers.ts  # Response security headers + CSP
│   │   ├── cn.ts           # clsx + tailwind-merge helper
│   │   ├── slugs.ts        # Slug generation
│   │   ├── gr92.ts            # GR-92 trail stages and beach notes from data/gr92.json
│   │   ├── mar-menor-report.ts # Latest IEO-CSIC Mar Menor report from data/mar-menor-report.json
│   │   ├── sea-temperature-normals.ts # Monthly Mediterranean sea temperature normals from data/sea-temperature-normals.json
│   │   ├── climate-normals.ts # AEMET monthly air climate normals from data/climate-normals.json
│   │   ├── when-to-go.ts      # Month rows and season summaries for /cuando-ir
│   │   ├── stay-bases.ts      # Places to stay from data/stay-bases.json and their beach profile for /donde-alojarse
│   │   ├── train-access.ts    # Cercanías Cartagena line 1 for beaches near its stations, from data/train-access.json
│   │   ├── municipality-facts.ts # Population, appraised value and tourist offices from data/municipality-facts.json
│   │   ├── zones.ts        # Beach zones from data/zones.json: lookup, ITREM label mapping, grouping
│   │   ├── status-styles.ts     # Badge Tailwind class maps
│   │   ├── images.ts
│   │   ├── schema.ts       # JSON-LD
│   │   └── collections.ts
│   ├── hooks/
│   │   ├── use-route-focus.ts    # Moves focus to the hash target or h1 after navigation
│   │   └── use-scroll-reveal.ts  # IntersectionObserver scroll reveal
│   ├── db/
│   ├── types/
│   ├── server.ts           # Worker entry: wraps the Start handler with security headers
│   ├── router.tsx
│   ├── styles.css
│   └── routeTree.gen.ts    # Generated — do not edit
├── data/                   # JSON — migrate to Turso after changes
├── .backlog/               # flowstate: tasks/, ideas/, reports/, learnings/
├── docs/                   # Project documentation (architecture, data-schema, …)
├── scripts/
├── public/                 # Static assets (sitemap.xml, …); pictures/ is local-only, mirrored to R2
├── .github/workflows/      # CI: check, test, build; deploy on push to main
├── drizzle.config.ts
├── vite.config.ts
├── vitest.config.ts
├── .env.example
└── README.md
```

## Frontend Architecture

### Routing

TanStack Router — files under `src/routes/`:

| Route                | File                    | Description                                            |
| -------------------- | ----------------------- | ------------------------------------------------------ |
| `/`                  | `index.tsx`             | Home: featured beaches, hero, entry to explorer        |
| `/explorar`          | `explorar/index.tsx`    | Full list with search and filters                      |
| `/playas/:slug`      | `playas/$slug.tsx`      | Beach detail                                           |
| `/municipios`        | `municipios/index.tsx`  | Municipality index                                     |
| `/municipios/:slug`  | `municipios/$slug.tsx`  | Beaches in one municipality                            |
| `/colecciones`       | `colecciones/index.tsx` | Thematic collections index                             |
| `/colecciones/:slug` | `colecciones/$slug.tsx` | One collection                                         |
| `/gr-92`             | `gr-92.tsx`             | GR-92 coastal trail: length, stages and sources        |
| `/cuando-ir`         | `cuando-ir.tsx`         | When to come: climate, sea and lifeguards by month     |
| `/donde-alojarse`    | `donde-alojarse.tsx`    | Where to stay: coastal bases compared by their beaches |
| any unmatched URL    | `$.tsx`                 | 404 with its own title                                 |

Root layout in `__root.tsx` provides document shell, meta, and global styles.

Route files stay thin; reusable UI lives under `src/components/` (layout + generic `ui/`) and cross-route features under `src/features/` (`ask/`, `beaches/`, `collections/`, `home/`, `listing/`, `municipalities/`).

### Internationalization

The site is served in Spanish (default, unprefixed URLs) and English (under `/en`). Code lives in `src/i18n/`.

**URLs.** Routes are declared once, with Spanish paths (`src/routes/`). English pages use translated path words: `/en/beaches/…`, `/en/municipalities/…`, `/en/collections/…`, `/en/explore`, `/en/when-to-go`, `/en/where-to-stay`, `/en/gr-92`. Beach and municipality slugs are the same in both languages; collections have an English slug (`en.slug` in `src/lib/collections.ts`). `src/i18n/paths.ts` converts between the public URL and the internal route path (`delocalizePath`, `localizePath`, `localizeHref`), and the router `rewrite` option in `src/router.tsx` applies it in both directions. So `<Link to="/playas/$slug">`, `navigate({ to: '/explorar' })`, `location.pathname` and route `params` always use the internal Spanish path, in both languages. Only raw `<a href>` strings to internal pages need `localizeHref(href, locale)`.

**Locale.** The first URL a router reads fixes its locale for the router's life (one router per SSR request, one per page load). The language switch (`src/components/layout/language-switch.tsx`) is a plain link, so changing language is a full page load. There is no `Accept-Language` redirect: each language has its own URL, linked by `hreflang`.

| Where                         | How to read the locale                                                    |
| ----------------------------- | ------------------------------------------------------------------------- |
| Component                     | `useLocale()` or `useMessages(messages)` from `@/i18n/locale-context`     |
| Route `loader` / `beforeLoad` | `context.i18n.locale`                                                     |
| Route `head`                  | `match.context.i18n.locale`                                               |
| Server function               | An explicit `locale` field in its input, coerced with `toLocale`          |
| Pure function in `src/lib/`   | A trailing `locale: Locale = DEFAULT_LOCALE` parameter                    |
| Root error component          | `useRouter().options.context.i18n.locale` (it renders above the provider) |

Server functions are called at `/_serverFn/…`, so they cannot see the page URL: the loader or component passes the locale in.

**Interface text.** Each area has a message module in `src/i18n/messages/` exporting one object typed `Messages<T>` (`{ es: T, en: T }`), so a missing key in either language is a type error. Entries are strings, or functions for counts and interpolation. Spanish strings are the original copy, moved verbatim. Label sets that also define keys or types stay in their `lib` module with a `…Messages` sibling (`OccupancyMessages`, `FlagMessages`, …). Numbers and dates use `INTL_LOCALE[locale]` (`es-ES`, `en-GB`). The site name "Playas de Murcia" and all place names stay in Spanish.

**Data.** The database and `data/*.json` hold Spanish text only. English copy lives in `data/translations/en/` (see [data-schema.md](./data-schema.md)):

- Beach `description` and `access`, catalog names (tags, services, activities, seas) and `soilType` are overlaid by `src/lib/db-data/localize.ts`, called inside server-function handlers so the 100 KB of beach text stays out of the browser bundle.
- Bundled data files with prose have a sibling overlay merged by their accessor in `src/lib/` when the locale is English (`getGr92(locale)`, `getStayBases(locale)`, `getFactSources(locale)`, …).
- Text with a closed vocabulary is translated by rule in code, not per record: lifeguard period dates (`formatLifeguardDates`), accessibility seasons (`formatAccessibilitySeason`), protection figures (`src/lib/protected-areas.ts`). Tests run every value in the data and fail on one without an English form.
- Weather text is fetched and cached in Spanish, so both languages share the cache; `src/lib/weather-text.ts` translates sky and wave descriptions and compass abbreviations at display time. AEMET free text outside its table stays in Spanish.

`pnpm test` fails when an English entry is missing or its Spanish source has changed (`src/lib/translations.test.ts`, `scripts/translation-sources.ts`).

**Server.** `src/server.ts` answers 301 for other spellings of an English URL (`/en/`, `/en/playas/x`), so each page has one URL per language. The HTML cache key keeps the public path, so languages never share an entry.

### SEO

Every page emits a self-referencing canonical, `hreflang` links for `es`, `en` and `x-default` (Spanish), and `og:locale` (`pageLinks` and `pageUrlMeta` in `src/lib/canonical.ts`). The sitemap lists both language URLs of each page with `xhtml:link` alternates.

Beach pages inject JSON-LD from `src/lib/schema.ts`. `scripts/generate-sitemap.ts` writes `public/sitemap.xml` from the database (home, section indexes, municipalities, collections, beach URLs). `robots.txt` references the sitemap.

### Styling

Tailwind CSS v4; global tokens and rules in `src/styles.css`.

### Images

Beach photos are **not in git** (`public/.gitignore` ignores `pictures/`). The source of truth is the local `public/pictures/` folder (originals plus `optimized/` WebP/AVIF variants from `pnpm optimize:images`), mirrored to the Cloudflare R2 bucket `playasmurcia-pictures` with `pnpm sync:pictures`. Production serves that bucket from its custom domain `img.playasmurcia.com`, cached by Cloudflare's CDN, so images never count as Worker requests and are not uploaded as Worker assets (`public/.assetsignore`).

Every picture URL goes through `pictureUrl()` (`src/lib/images.ts`). It prefixes `VITE_PICTURES_BASE_URL` when set (production and CI), and falls back to `/pictures` otherwise, which Vite serves from `public/` in local dev.

When `PLAYASMURCIA_OPTIMIZED_IMAGES` is true at build time, `ResponsiveImage` (`src/components/ui/responsive-image.tsx`) and `PageHero` emit `<picture>` with AVIF and WebP sources and the original raster as fallback. Locally the flag is detected from `public/pictures/optimized/`. CI, which has no pictures, sets it explicitly.

## Generated files

- `src/routeTree.gen.ts` — generated by TanStack Router; do not edit by hand.

## Data Architecture

### Data flow

```
data/*.json ──→ scripts/migrate-to-database.ts ──→ Turso (libSQL)
                                                        │
                                                        ▼
                                              src/lib/db-data.ts
                                                        │
                                                        ▼
                                              route loaders → components
                                                        │
                                                        ▼
                                              src/lib/schema.ts (JSON-LD)

External APIs (AEMET, Open-Meteo, 112 COPLA) ──→ src/lib/edge-cache.ts ──→ loaders
  (Cloudflare Cache API in production, in-memory fallback in local dev)

GET document ──→ src/server.ts ──→ src/lib/html-cache.ts ──→ SSR only on a miss
  (Cache API, key = deploy version + path + the route's known search parameters,
   edge TTL 1 h (404 pages 60 s), browsers `no-cache`; server-function calls,
   redirects, errors and non-HTML responses are never cached)
```

The cache key keeps only the search parameters the matched route validates
(the keys returned by its `validateSearch`), sorted by name. Values are only
re-encoded by `URLSearchParams`, the parser the router uses, never re-validated.
Unknown parameters such as `fbclid`, `utm_*` or random cache busters share the
entry of the bare URL; routes without `validateSearch` drop the whole query.

Rendered HTML is static per URL: weather, flags and 112 status load client-side
through server functions after hydration. The cache key includes the Worker
version id (`CF_VERSION_METADATA` binding), so a deploy invalidates every entry
without a purge; data edits become visible after the next deploy or after the
1-hour edge TTL. Local dev (`import.meta.env.DEV`) never caches HTML.

#### Markdown for agents

Requests whose `Accept` header prefers `text/markdown` over `text/html` get the
same page as markdown (the Free zone plan has no Cloudflare Markdown for
Agents). `src/server.ts` renders the page as HTML (through the HTML cache),
streams it through `HTMLRewriter`, and `src/lib/html-to-markdown.ts` converts
the `<main>` element: headings, paragraphs, lists, links and images become
markdown, with the title and meta description as front matter. Navigation,
buttons, SVG and `aria-hidden` content are dropped. The markdown is cached
under its own key variant (`/markdown/<version>/…`), and every HTML or markdown
document carries `Vary: Accept`. Markdown responses also send the
`Content-Signal` header that `public/robots.txt` declares.

Live data reaches people through client-side widgets that never run for a
markdown request, so `withBeachConditions`
(`src/lib/beach-conditions-markdown.ts`) inserts a "Condiciones recientes"
section before the first `##` of a beach page: the same forecast the page shows
(`fetchBeachForecast`) and the 112 flag, with the fetch and observation times.
It sits inside the markdown cache entry, so it can be up to one edge TTL old. If
no source answers, the response is `no-store` so an outage is not cached.

HTML responses advertise the markdown copy with an RFC 8288 `Link` header
(`<path>; rel="alternate"; type="text/markdown"`), added outside the HTML cache
so markdown responses never carry it. The homepage also links
`</sitemap.xml>; rel="sitemap"`. There is no `api-catalog`, `service-desc` or
`service-doc` link because the site has no public API.

#### WebMCP tools for in-browser agents

`src/features/webmcp/` registers three read-only tools with the browser's
WebMCP `ModelContext` (W3C WebML CG draft, Chromium origin trial) after
hydration: `search_beaches` (name, municipality, sea, services, activities,
tags, flags, sort, limit), `get_beach` (slug), `get_beach_weather` (slug) and `get_coast_today`.
`src/lib/webmcp.ts` feature-detects `document.modelContext` (falling back to
the deprecated `navigator.modelContext`) and no-ops elsewhere, so browsers
without the API are unaffected. Agent input is coerced in `tool-input.ts`,
human-readable names are mapped to the explorer's numeric filters in
`resolve-search.ts`, and the data comes from server functions in
`webmcp-server.ts` that reuse `beach-queries`, `beach-filters` and
`open-meteo`. `search_beaches` and `get_beach` also navigate the page to
`/explorar` or `/playas/$slug` so the user sees what the agent found.
Tool names and schemas are the same in both languages. Input names resolve
against the Spanish catalog plus the English names; on English pages the output
uses English catalog names, English beach copy and `/en/…` URLs.

#### Free-text search

The homepage hero carries `AskBar` (`src/features/ask/ask-bar.tsx`): the
visitor describes a beach ("cala tranquila con perro") and lands on `/explorar`
with the matching filters applied. The `ask` search parameter carries the
question so `AskNote` can show how it was read; any filter change drops it.

`askBeachesFn` (`ask-server.ts`) answers in two steps (`answer-question.ts`):

1. **Model.** Workers AI gets a system prompt listing the catalog names
   (`ask-prompt.ts`) and answers in JSON Mode against a schema whose values are
   those names. The answer is untrusted: it goes through the same
   `parseSearchInput` and `buildSearchParams` as WebMCP agent input, so a value
   outside the catalog is dropped. A name filter that leaves no result is
   dropped too.
2. **Keyword rules.** `interpret-locally.ts` matches catalog names and a short
   list of word stems. It answers when the `AI` binding is missing (tests,
   a deploy without it), the call fails or times out (8 s), the visitor is over
   the rate limit, or the model's filters match no beach. Asking never fails.

Questions may be in Spanish or English on either site. The prompt carries an
"English = Spanish" glossary of the catalog while the schema values stay
Spanish, and the keyword rules hold English stems next to the Spanish ones.
On English pages the explorer's name search (`q`) also reads "beach" and
"cove" as "playa" and "cala". The cache namespace is `ask-v2`
(`ASK_CACHE_NAMESPACE`); bump it when the prompt changes.

Cost is bounded three ways: the question is cut to 200 characters, model
answers are cached for a day in the Cache API under the normalized question,
and two Workers Rate Limiting bindings count only uncached questions:
`ASK_RATE_LIMITER` (10 per minute per client, keyed by IPv4 address or IPv6
/64 prefix, `visitor-key.ts`) and `ASK_GLOBAL_RATE_LIMITER` (120 per minute for
everyone together). Both are counted per Cloudflare location, so they slow
abuse down without being a hard budget: set a Workers AI spend alert in the
dashboard. A model failure is logged with `console.error`. Empty or `{}`
answers are not cached. Bump `ASK_CACHE_NAMESPACE` when the prompt changes. Local dev calls the real model
(the `AI` binding is always remote and bills the account) and skips the cache.

#### Coast chart

`buildCoastChart` (`src/lib/coast-chart.ts`) runs in the homepage loader and
turns every beach's coordinates into plain drawing data: positions in an
equirectangular projection narrowed by the cosine of the mean latitude, one
label per municipality at the mean of its beaches, a quarter-degree graticule
and a 10 km scale bar. `CoastChart` (`src/features/home/coast-chart.tsx`) only
draws it. There is no coastline geometry: the 193 beaches trace the coast
themselves.

### Database (Turso / libSQL)

Runtime reads use a network-accessible libSQL URL (`TURSO_DATABASE_URL` / `DATABASE_URL` and `TURSO_AUTH_TOKEN`). See [development.md](./development.md) for local vs production env (including `turso dev` for offline-friendly HTTP).

#### Tables

| Table            | Records | Description            |
| ---------------- | ------- | ---------------------- |
| beaches          | 194     | Main beach data        |
| municipalities   | 9       | Coastal municipalities |
| seas             | 2       | Water bodies           |
| services         | 9       | Available services     |
| activities       | 10      | Beach activities       |
| tags             | 17      | Categorical tags       |
| beach_services   | ~700    | Junction               |
| beach_activities | ~900    | Junction               |
| beach_tags       | ~750    | Junction               |

### JSON files (`data/`)

Authoritative **editorial source** for bulk fields; after edits, run migration so Turso stays in sync. Schemas: [data-schema.md](./data-schema.md).

Exception: `data/certification-seasons.json` is not migrated. `src/lib/certification-seasons.ts` imports it statically (`resolveJsonModule`), so a new season year ships with the next deploy without a DB migration.

`data/gr92.json` is bundled by `src/lib/gr92.ts`; `src/routes/gr-92.tsx` renders the trail page and `src/features/beaches/gr92-notice.tsx` the notice on the beaches at stage points. `scripts/generate-sitemap.ts` lists `/gr-92`.

`data/train-access.json` is bundled by `src/lib/train-access.ts` and rendered by `src/features/beaches/train-access-notice.tsx` inside the "Cómo llegar" section.

`data/mar-menor-report.json` is bundled by `src/lib/mar-menor-report.ts` and rendered by `src/features/collections/mar-menor-report-card.tsx` on `/colecciones/mar-menor` only.

`data/sea-temperature-normals.json` is written by `scripts/sea-temperature-normals.py` (Python, run with `uv`; the only non-TypeScript script, because the Copernicus Marine toolbox is a Python package), bundled by `src/lib/sea-temperature-normals.ts` and rendered by `src/features/collections/sea-temperature-normals-card.tsx` on `/colecciones/mar-mediterraneo` only.

`data/climate-normals.json` is written by `scripts/fetch-climate-normals.ts` and bundled by `src/lib/climate-normals.ts`. `/cuando-ir` joins it with the sea temperature normals and the lifeguard periods in `src/lib/when-to-go.ts`; the page has no loader because every source is bundled.

`data/stay-bases.json` is hand-edited and bundled by `src/lib/stay-bases.ts`. `/donde-alojarse` counts each base's profile from the beaches in the database, so the page does have a loader. `scripts/generate-sitemap.ts` lists both pages. Both pages are linked from the footer and the homepage, not from the navbar.

`data/municipality-facts.json` is bundled the same way by `src/lib/municipality-facts.ts` and rendered by `src/features/municipalities/municipality-facts-panel.tsx`, keyed by INE code. Population, appraised value, income and tourist-dwelling share are each drawn by `fact-comparison-chart.tsx` as ranked bars across the coastal municipalities (`getFactComparison`), with the regional or national average as a marker. Fiestas are drawn by `fiesta-calendar.tsx`: one row per fiesta with its months marked on a January-to-December strip. It needs no DB column or migration.

`data/zones.json` is bundled the same way by `src/lib/zones.ts` for zone names, kinds and order. The per-beach `zone` id itself lives in `beaches.json` and the `beaches.zone` column, so it does need the migration. `data/source/itrem-localities.json` is evidence only: neither bundled nor migrated.

## Scripts and deployment

Maintenance and data scripts are listed in [development.md](./development.md).

| Component       | Technology                                                           |
| --------------- | -------------------------------------------------------------------- |
| **Hosting**     | Cloudflare Workers (`www.playasmurcia.com`, apex redirects to `www`) |
| **Images**      | Cloudflare R2 bucket on `img.playasmurcia.com`                       |
| **Old assets**  | Private R2 bucket `playasmurcia-assets` (hashed files of every deploy) |
| **Database**    | Turso (libSQL)                                                       |
| **Vite plugin** | `@cloudflare/vite-plugin` (workerd SSR)                              |
| **CI/CD**       | GitHub Actions (`.github/workflows/ci.yml`)                          |

Deployment: every push to `main` runs `pnpm check`, `pnpm test` and `pnpm build`, then `wrangler deploy`. Pull requests run the same checks without deploying. Just before the deploy, `pnpm archive:assets` copies the build's hashed files to the private R2 bucket `playasmurcia-assets`. Each Worker version serves only its own `/assets/` files, and for a short time after a deploy both versions answer requests, so a page can ask the wrong version for its CSS or JavaScript. `src/server.ts` serves such a file from the bucket (`src/lib/asset-archive.ts`), which also covers rollbacks and tabs left open. Nothing is deleted from the bucket. Manual deploys use `pnpm run deploy` (plain `pnpm deploy` is a pnpm built-in) from a machine with `.env` set and `VITE_PICTURES_BASE_URL=https://img.playasmurcia.com` exported. Images are deployed separately with `pnpm sync:pictures`.

The workerd runtime is not Node.js: `@libsql/client` uses the web client and does not support `file:` database URLs. See [development.md](./development.md) for environment setup.
