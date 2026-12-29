# Development Guide

## Environment Setup

This repository uses **pnpm** (version in `package.json` → `packageManager`). With Node 20+, run `corepack enable` once so the correct pnpm is used. Do not commit or rely on `package-lock.json` (npm).

```bash
# 1. Install dependencies
pnpm install

# 2. Set up environment
cp .env.example .env
# Edit .env if needed (defaults work for local dev)

# 3. Push database schema to local SQLite
pnpm drizzle-kit push

# 4. Migrate JSON data to local database
pnpm tsx scripts/migrate-to-database.ts

# 5. Start dev server
pnpm dev
```

## Commands

```bash
pnpm dev           # Start dev server at http://localhost:3000
pnpm build         # Generate sitemap + build for production
pnpm generate:sitemap  # Generate sitemap only
pnpm preview       # Preview production build
pnpm lint          # Run Oxlint (type-aware)
pnpm lint:fix      # Run Oxlint with auto-fix
pnpm format        # Oxfmt: `src/**/*.{ts,tsx,css}` and `scripts/**/*.js`
pnpm type-check    # TypeScript type checking (tsc --noEmit)
pnpm check         # Type-check + Oxlint (`src/`) + Oxfmt on the same globs as `format`
pnpm test          # Run tests (also runs test:tz)
pnpm test:tz       # Forecast weekday test under TZ=America/New_York
pnpm test:watch    # Run tests in watch mode
pnpm test:coverage # Run tests with coverage report
pnpm check:translations                  # List English copy that is missing or older than its Spanish source
pnpm check:translations --write-hashes   # Mark the current English copy as up to date (after translating)
pnpm score:picture-quality                  # Set beaches.json pictureQualityScore from public/pictures
pnpm run score:picture-quality -- --dry-run # Preview counts without writing JSON
pnpm run score:picture-quality -- --json-out /tmp/picture-quality-report.json
pnpm run prune:small-pictures -- --dry-run  # List picture refs that would be removed (<600px short side)
pnpm run prune:small-pictures               # Remove those refs from beaches.json
pnpm run prune:small-pictures -- --delete-files  # Also delete unreferenced rasters from public/pictures
pnpm optimize:images           # Generate WebP variants + thumbnails in public/pictures/optimized/
pnpm sync:pictures --dry-run     # Preview what would be uploaded to / deleted from R2
pnpm sync:pictures             # Mirror public/pictures/ to the R2 bucket (img.playasmurcia.com)
pnpm run deploy                # Build and deploy to Cloudflare Workers from this machine (`pnpm deploy` is a pnpm built-in)
```

### Dev reports and UI reviews

No registry file or `pnpm reports:status`. **Authoritative workflow and paths:** [AGENTS.md](../AGENTS.md) — _Reports, UI reviews, and audits (mandatory for agents)_.

## Database Commands

```bash
pnpm drizzle-kit push    # Push schema to the same DB the app uses (see env priority below)
pnpm drizzle-kit studio  # Open Drizzle Studio (database viewer)
pnpm tsx scripts/migrate-to-database.ts   # Migrate JSON to database
pnpm tsx scripts/validate-migration.ts    # Validate migration
```

### Environment Variables

Connection order matches [`src/db/client.ts`](../src/db/client.ts) and [`drizzle.config.ts`](../drizzle.config.ts): **`DATABASE_URL` wins over `TURSO_DATABASE_URL`**.

```bash
# Both dev and production use Turso remote
TURSO_DATABASE_URL=libsql://your-db.turso.io
TURSO_AUTH_TOKEN=your-token
```

Copy `.env.example` to `.env` and set real Turso credentials.

#### CI and deployment

`.github/workflows/ci.yml` runs on pull requests (build, check, `node scripts/validate-beaches.js`, test) and on pushes to `main` (same, then `wrangler deploy`). CI enforces the beach data validator: data it rejects fails the run and never deploys. It needs these GitHub repository settings:

| Name                     | Kind     | Purpose                                                      |
| ------------------------ | -------- | ------------------------------------------------------------ |
| `CLOUDFLARE_API_TOKEN`   | Secret   | Deploy and R2 asset archive (Cloudflare "Edit Cloudflare Workers" token template) |
| `CLOUDFLARE_ACCOUNT_ID`  | Secret   | Deploy                                                       |
| `VITE_MAPBOX_TOKEN`      | Secret   | Inlined into the client bundle at build time                 |
| `TURSO_DATABASE_URL`     | Secret   | The sitemap step of `pnpm build` queries the database        |
| `TURSO_AUTH_TOKEN`       | Secret   | Same                                                         |
| `VITE_PICTURES_BASE_URL` | Variable | `https://img.playasmurcia.com`                               |
| `VITE_CF_BEACON_TOKEN`   | Variable | Web Analytics site token; unset turns the beacon off         |

Runtime secrets of the Worker (`TURSO_*`, `AEMET_API_KEY`) live in Cloudflare (`wrangler secret put`), not in GitHub.

`VITE_MAPBOX_TOKEN` (Mapbox public `pk.*` token) powers the beach maps. Vite inlines it into the client bundle at build time, so it must also be set in the Cloudflare build environment, and it should be URL-restricted in the Mapbox dashboard. Never hardcode it: GitHub push protection rejects commits that contain it.

#### Analytics

Traffic is measured with Cloudflare Web Analytics: a beacon script that sets no cookies and stores nothing on the visitor's device, so the site needs no consent banner. `src/routes/__root.tsx` renders the script only when `VITE_CF_BEACON_TOKEN` is set at build time, which keeps local development and tests out of the numbers. The token is public (it ships in the HTML) and comes from the Cloudflare dashboard: Analytics & Logs → Web Analytics → the site → Manage site → JS snippet. Cloudflare's automatic setup does not inject the beacon into this Worker's responses, so the site uses the JS snippet installation. Reports live in the same dashboard section. The CSP in `src/lib/security-headers.ts` allows the beacon's script and reporting origins.

#### HTTPS and security headers

- The Cloudflare zone setting **SSL/TLS → Edge Certificates → Always Use HTTPS** is on, so plain HTTP requests get a 301 to HTTPS. Re-check with `curl -sI http://www.playasmurcia.com/` after any zone change
- SSR responses get their security headers from `src/server.ts` (the Worker entry named in `wrangler.jsonc`) through `src/lib/security-headers.ts`; static assets get theirs from `public/_headers`. The CSP is **enforcing** (`Content-Security-Policy`) and applies to SSR HTML only. When adding a third-party origin (images, tiles, fonts, APIs), add it to `src/lib/security-headers.ts` or the browser will block it

#### Important: Cloudflare Workers runtime constraints

The Cloudflare Vite plugin runs SSR in a **workerd** runtime (not Node.js). This means:

- `@libsql/client` resolves to the **web client** (not the Node client)
- The web client **does not support `file:` URLs** — only `libsql:`, `wss:`, `ws:`, `https:`, `http:`
- **Do not set `DATABASE_URL=file:./local.db`** — it will fail at runtime with `URL_SCHEME_NOT_SUPPORTED`
- Both dev and production must use a network-accessible database (Turso remote)

If you need offline dev, use `turso dev --db-file local.db --port 8181` and set `DATABASE_URL=http://127.0.0.1:8181`.

#### Keeping remote DB in sync

After modifying `src/db/schema.ts`, push the schema to Turso:

```bash
# Via drizzle-kit (may have auth issues)
pnpm drizzle-kit push

# Alternative: via turso CLI directly
turso db shell playasmurcia "ALTER TABLE beaches ADD COLUMN new_column TEXT;"
```

After modifying `data/*.json`, re-run migration against Turso:

```bash
NODE_ENV=production pnpm tsx --env-file=.env scripts/migrate-to-database.ts
```

Both parts are required. Without `NODE_ENV=production` the script writes to `DATABASE_URL` or `file:./local.db`, never to Turso, and tsx does not load `.env` on its own (`URL_INVALID: The URL 'undefined'`). The script clears and reinserts every table without a transaction, so the live site may briefly show partial data.

CI never runs this migration against Turso: a push to `main` deploys code only, and the migration step in `ci.yml` seeds a throwaway local DB for tests. Migrate **before** pushing, since the CI build generates `sitemap.xml` from the production DB.

### Workers AI in local dev

The homepage free-text search calls Workers AI through the `AI` binding in `wrangler.jsonc`. That binding is always remote: `pnpm dev` needs a Cloudflare login (`wrangler login` or `CLOUDFLARE_API_TOKEN` with Workers AI access) and each uncached question bills the account. Without access the call fails and the keyword rules answer instead, so the search still works. Unit tests never reach the model.

## Workflow

### Task Management

Tasks are tracked in `.backlog/` with the [flowstate](https://github.com/jmlweb/skills-monorepo/tree/main/plugins/flowstate) plugin (`/flowstate:*` skills) — see [AGENTS.md](../AGENTS.md) for the command table.

Task files live in `.backlog/tasks/{pending,active,complete}/` as `TSK-NNN-slug.md`.
`.backlog/tasks/index.md` tracks stats and current focus.
`.backlog/learnings/` collects insights from development (`LRN-NNN-*`).
`.backlog/reports/{pending,complete}/` holds QA findings and UI reviews (`RPT-NNN-*`).

### Backlog

All pending tasks live in `.backlog/tasks/pending/` — see `.backlog/tasks/index.md` for the full list.

## Scripts

Data processing scripts live in `scripts/`. Run with:

```bash
node scripts/script-name.js
# or for TypeScript scripts:
pnpm tsx scripts/script-name.ts
```

### Available Scripts

| Script                           | Purpose                                                                                           | Frequency                                             |
| -------------------------------- | ------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| `migrate-to-database.ts`         | Migrate JSON data to SQLite/Turso                                                                 | Once (or after JSON changes)                          |
| `validate-migration.ts`          | Validate database migration                                                                       | After migration                                       |
| `add-certifications.js`          | Update Blue Flag, Q Quality, Ecoplayas and their season years (see below)                         | Annual (spring)                                       |
| `add-lifeguard-info.js`          | Update COPLA lifeguard data                                                                       | Seasonal (summer)                                     |
| `validate-beaches.js`            | Validate all beach data                                                                           | Every CI run (enforced); locally after JSON edits     |
| `generate-sitemap.ts`            | Generate `public/sitemap.xml` from database, with both language URLs of each page and their `hreflang` alternates | Every build (automatic)                               |
| `check-translations.ts`          | Compare `data/translations/en/` with the Spanish sources (`translation-sources.ts` is its registry); `--write-hashes` stamps entries as current. No env vars | After every edit to Spanish copy that has an English version; `pnpm test` runs the same check |
| `score-beach-picture-quality.ts` | Set `pictureQualityScore` in `beaches.json` from image dimensions                                 | After adding or replacing files in `public/pictures/` |
| `prune-small-beach-pictures.ts`  | Remove `pictures` entries with missing/unreadable or short side under 600px; optional file delete | After auditing thumbnails; then re-score + migrate    |
| `fix-orthography.js`             | Proofread Markdown with local Ollama (`/api/chat`); default scope `docs/**/*.md`                  | Ad hoc (review diffs before `--write`)                |
| `screenshot.ts`                  | Capture page screenshots via Playwright (desktop/mobile, full-page; `--scroll` walks the page first so lazy images and scroll-reveal sections render) | Ad hoc (UI reviews)                                   |
| `add-bathing-water-quality.ts`   | Set the official EU bathing-water class and season from the EEA / NÁYADE dataset                  | Annual (after the EEA season release, around June); then migrate |
| `fetch-beach-accessibility.ts`   | Parse the FAMDIF "Accesibilidad" sheet of every ITREM beach page into `data/accessibility.json`; then set the `assisted-bathing` service on beaches with staff-assisted bathing and migrate | Each summer when ITREM publishes the season's sheets |
| `fetch-protected-areas.ts`       | Intersect beach coordinates (200 m buffer) with the EEA Natura 2000 service and the CARM ENP WFS into `data/protected-areas.json` | Yearly (new Natura 2000 release) or after adding beaches |
| `fetch-itrem-dimensions.ts`      | Read official length and average width from each ITREM beach sheet into `data/beach-dimensions.json` | Yearly (ITREM sheet refresh) or after adding beaches |
| `derive-sunset-tag.ts`           | Set the `puesta-sol` tag in `beaches.json` from `shoreBearing` (`--dry-run` to preview); see Sunset Tag in business-rules.md | After adding beaches or changing `shoreBearing`; then migrate |
| `assign-zones.ts`                | Set `zone` in `beaches.json` from the ITREM locality snapshot and `data/zones.json`; `--fetch` refreshes the snapshot | After adding beaches or editing `data/zones.json`; then migrate |
| `optimize-images.ts`             | Generate WebP/AVIF variants and responsive thumbnails in `public/pictures/optimized/`             | After adding or replacing source images               |
| `sea-temperature-normals.py` | Compute 1991–2020 monthly sea temperature normals for the Mediterranean coast from Copernicus Marine into `data/sea-temperature-normals.json` (see below) | Only when the reference period or the product version changes |
| `fetch-climate-normals.ts` | Fetch AEMET's monthly climate normals for the coastal stations into `data/climate-normals.json` (see below) | Only when AEMET publishes a new reference period |
| `normalize-brightness.ts`        | Normalize brightness/contrast of source photos via histogram stretching (in-place)                | Before `optimize:images`, after new source images     |
| `sort-pictures-by-resolution.ts` | Sort `pictures` arrays in `beaches.json` by image resolution (highest first), keeping the cover `pictures[0]` in place | After adding new pictures; then migrate               |
| `source-wikimedia-pictures.ts`   | Search and review Wikimedia Commons CC photos for beaches. `--search` fills `data/source/wikimedia-candidates/`; `--review` is interactive; `--pick 544=1,567=2` approves candidate numbers non-interactively. Approved pictures are copied to `public/pictures/` and credited in `data/picture-credits.json` (author, licence, source). Accepted licences: CC BY, CC BY-SA, CC0, public domain | Ad hoc (when beaches need photos)                     |
| `download-playas-nexo-images.ts` | Download beach images from CARM Nexo open data portal                                             | One-off (initial image sourcing)                      |
| `sync-pictures-to-r2.sh`         | Mirror `public/pictures/` to the R2 bucket with rclone (uploads changes, deletes removed files)    | After any script that adds, prunes or re-encodes pictures |
| `archive-assets.js` | Copy the hashed files of the build in `dist/client/assets` to the R2 bucket `playasmurcia-assets`. Needs `CLOUDFLARE_API_TOKEN` with R2 write access (or a wrangler login) | Every deploy, before `wrangler deploy`; CI and `pnpm run deploy` do it |

`sync-pictures-to-r2.sh` needs `rclone` (`brew install rclone`) and `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` in `.env`. Create the keys as a bucket-scoped R2 API token (Object Read & Write) in the Cloudflare dashboard. Run it **before** deploying code that references new pictures. Uploads get `Cache-Control: public, max-age=604800`, so a picture replaced in place can take up to a week to refresh for returning visitors. Prefer new file names for replacements.

### Yearly certification refresh (`add-certifications.js`)

Run each spring, after ADEAC publishes the Blue Flag awards (usually early May), and whenever ICTE publishes a per-beach Q de Calidad list.

1. Get the new lists. Blue Flag: the ADEAC results ([banderaazul.org](https://www.banderaazul.org/resultados-playas)) or the CARM page cited in the script. Q de Calidad: ICTE ([calidadturisticahoy.es](https://www.calidadturisticahoy.es)).
2. In `scripts/add-certifications.js`, update `BLUE_FLAG_CODES` / `Q_QUALITY_CODES` / `ECOPLAYAS_CODES` (beach `code` values) and set `BLUE_FLAG_SEASON` / `Q_QUALITY_SEASON` to the award year of each list you refreshed. Leave a season unchanged when its list was not re-verified.
3. Run the script. It rewrites `certifications` in `data/beaches.json` and writes `data/certification-seasons.json`. With unchanged lists, `git diff data/` stays empty.

   ```bash
   node scripts/add-certifications.js
   node scripts/validate-beaches.js
   ```

4. Update the counts under _Beach Certifications_ in [business-rules.md](./business-rules.md).
5. If `data/beaches.json` changed, migrate Turso by hand before pushing (`pnpm tsx scripts/migrate-to-database.ts` against production). A change to `data/certification-seasons.json` alone needs no migration: it ships with the next deploy.

No env vars or keys are needed.

## Cost Optimization

### Ollama for AI Tasks

Use Ollama instead of paid APIs for:

- Text generation
- Description writing
- Data extraction

Available models:

- `gemma3:4b`: General text tasks
- `llama3.2:latest`: Chat and general tasks
- `nomic-embed-text:latest`: Embeddings

#### Official bathing-water quality (`add-bathing-water-quality.ts`)

```bash
pnpm tsx scripts/add-bathing-water-quality.ts
node scripts/validate-beaches.js
```

Sets `waterQuality` and `waterQualitySource` in `data/beaches.json` from the EEA bathing water map service (the EEA republishes the NÁYADE data of the Ministerio de Sanidad). It picks the newest bathing season the EEA publishes, so run it once a year after the release (around June). No API key or env var is needed. Beaches without a classified Región de Murcia sampling point within 500 m lose their class. The matching rules are in [business-rules.md](./business-rules.md#bathing-water-quality). Afterwards run the Turso migration (see [Keeping remote DB in sync](#keeping-remote-db-in-sync)).

#### Train access (`data/train-access.json`)

`scripts/cercanias-cartagena-timetable.ts` reads the Renfe Cercanías GTFS (no key; CC BY 4.0) and prints the stations of Cercanías Cartagena line 1, the journey time, the trains per direction for every date in the feed and the distance from each listed beach to its nearest station. Copy the figures into `data/train-access.json` by hand, with the feed's first and last dates. The feed covers about a month, so run it when Renfe announces a timetable change and at least at the start of summer and of autumn:

```bash
curl -L -o /tmp/cer.zip https://ssl.renfe.com/ftransit/Fichero_CER_FOMENTO/fomento_transit.zip
unzip -o /tmp/cer.zip -d /tmp/cer
pnpm tsx scripts/cercanias-cartagena-timetable.ts /tmp/cer
```

The file ships with the next deploy; no DB migration.

#### Sea temperature normals (`data/sea-temperature-normals.json`)

```bash
copernicusmarine login   # once; free account at https://data.marine.copernicus.eu/register
uv run scripts/sea-temperature-normals.py
```

Needs [`uv`](https://docs.astral.sh/uv/), which installs the pinned `copernicusmarine` toolbox in a throwaway environment (the script declares it inline), and a Copernicus Marine account. Credentials come from `copernicusmarine login` (stored under `~/.copernicusmarine/`) or from `COPERNICUSMARINE_SERVICE_USERNAME` and `COPERNICUSMARINE_SERVICE_PASSWORD`. The run downloads about 30 years of daily data for a small box and takes under a minute. Normals for a fixed period do not change, so rerun only to move the reference period (the next WMO period is 2001–2030) or after Copernicus replaces the product. The file ships with the next deploy; no DB migration.

#### Climate normals (`data/climate-normals.json`)

```bash
pnpm tsx scripts/fetch-climate-normals.ts
```

Needs `AEMET_API_KEY` in `.env` (the same key the Worker uses for beach forecasts; AEMET keys expire, so request a new one if the call answers 401). The script reads the reference period from the dataset metadata and fails if a station lacks temperature or rain-day normals. Normals for a fixed period do not change: rerun only when AEMET publishes a new period, then recheck the season sentences in `src/routes/cuando-ir.tsx`. To add a station, add it to `STATIONS` in the script; Águilas returns empty values today. The file ships with the next deploy; no DB migration.

#### Stay bases (`data/stay-bases.json`)

Hand-edited, no script. After adding a zone to `data/zones.json`, add it to one base: `src/lib/stay-bases.test.ts` fails until every zone belongs to exactly one. The file ships with the next deploy; no DB migration.

#### Mar Menor report (`data/mar-menor-report.json`)

Edited by hand, no script. Monthly, and after any heavy rain on the Campo de Cartagena: open <https://belich.ieo.csic.es/publicaciones/>, find the report covering the most recent period, and update `title`, `publishedOn`, `period`, `url` and `conclusion` (one sentence paraphrasing the report's conclusion). Set `checkedOn` to the day of the check even when no newer report exists. The file ships with the next deploy; no DB migration. Details: [data-schema.md](./data-schema.md#mar-menor-report).

#### Municipality facts (`data/municipality-facts.json`)

Edited by hand, no script. Fiestas: when ITREM updates its lists (the PDFs carry an "Actualizado" line), compare them with the `fiestas` block and add the BOE or BORM reference of any new declaration after reading it in the gazette. Each summer, when the Servicio Murciano de Salud publishes its summer plan note (end of June): replace the `summerHealth` block (`season`, `publishedOn`, `planEndsOn`, `sourceUrl` and the points per municipality), keeping only what the note says. Yearly: refetch `https://servicios.ine.es/wstempus/js/ES/DATOS_TABLA/2883?tip=AM&nult=1` and update `population`. Quarterly: update `appraisedValue` from the CREM `sec71.pdf` ("Total vivienda libre" block). Offices: re-check each municipality's site. The file ships with the next deploy; no DB migration. Details: [data-schema.md](./data-schema.md#municipality-facts).

#### Beach zones (`assign-zones.ts`)

```bash
pnpm tsx scripts/assign-zones.ts            # Use the committed ITREM snapshot
pnpm tsx scripts/assign-zones.ts --fetch    # Refresh data/source/itrem-localities.json first (~1 min, 193 requests)
node scripts/validate-beaches.js
```

Sets `zone` in `data/beaches.json` from `data/source/itrem-localities.json` and the hand curation in `data/zones.json`. `--fetch` reads each ITREM page (`https://itrem.carm.es/es/playa/<slug>-<code>/`, decoded as Latin-1) with a 250 ms pause between requests. No API key or env var is needed. A new beach or a new ITREM label makes the script or `validate-beaches.js` fail until `data/zones.json` gets a curated entry. Run it when beaches are added or the curation changes. Rules: [business-rules.md](./business-rules.md#beach-zones). Afterwards migrate Turso: the `zone` column must exist first (`pnpm drizzle-kit push` against production), then run the data migration (see [Keeping remote DB in sync](#keeping-remote-db-in-sync)).

#### Spell-check Markdown (`fix-orthography.js`)

The Ollama CLI (`ollama run`) does not provide a `--stdin` flag on current versions; this script uses the HTTP API instead (`OLLAMA_HOST`, default `127.0.0.1:11434`).

```bash
ollama pull gemma3:4b
pnpm run fix:orthography                    # dry-run: git-style diff on stdout
pnpm run fix:orthography -- --write         # apply corrections in place
pnpm run fix:orthography -- --lang es .backlog/reports/complete/RPT-009-content-quality-snapshot.md
```

Default behavior processes all `**/*.md` under `docs/`. Pass file paths or repeat `--root DIR` to include other trees. **Do not** use this on `data/beaches.json` or generated beach fields without a dedicated workflow—LLM output can break JSON or alter controlled copy.

Options: `--model`, `--max-chunk`, `--delay-ms`. See `node scripts/fix-orthography.js --help`.

### Script Output

For long-running scripts, return the command instead of running directly:

```bash
# Instead of streaming large outputs, suggest:
node scripts/add-certifications.js
```

This saves tokens by avoiding large output streams in the conversation.

## Testing

- **Unit tests**: Pure functions with Vitest
- **Component tests**: React components with Testing Library
- **E2E tests**: Planned (not yet set up)

Run tests:

```bash
pnpm test           # Run all tests
pnpm test:watch     # Watch mode
pnpm test:coverage  # Coverage report (requires @vitest/coverage-v8)
```

## UI guidelines

See [ui-guidelines.md](./ui-guidelines.md). Image pipeline (`optimize:images`, `ResponsiveImage`) is summarized in [architecture.md](./architecture.md#images).

## Code Style

- TypeScript strict mode
- Oxlint with [`@jmlweb/oxlint-config-react`](https://www.npmjs.com/package/@jmlweb/oxlint-config-react) (project overrides and `options.typeAware` in `oxlint.config.ts`). `@typescript-eslint/naming-convention` has no Oxlint port, so naming is no longer linted
- Oxfmt with [`@jmlweb/oxfmt-config-base`](https://www.npmjs.com/package/@jmlweb/oxfmt-config-base) (`semi: false` and Tailwind class sorting against `src/styles.css` in `oxfmt.config.ts`). Oxfmt also sorts imports
- TypeScript 7 and 6 run side by side, as the TypeScript team recommends: `@typescript/native` (an alias of `typescript@7`) provides the `tsc` that `pnpm type-check` and `pnpm check` run, while `typescript` is an alias of `@typescript/typescript6`. The `@eslint-react` plugin depends on typescript-eslint, which needs the classic TypeScript JS API that TypeScript 7 no longer ships
- Functional approach (functions over classes)
- Named exports only (no default exports)

See the project root [AGENTS.md](../AGENTS.md) for project rules, task workflow, and the documentation checklist.

## Troubleshooting

### `local.db` not found

The local SQLite database is not committed to git. Create it:

```bash
pnpm drizzle-kit push
pnpm tsx scripts/migrate-to-database.ts
```

### Turso connection errors / HTTP 401

Turso rejected the request. Common causes:

1. **Expired token** — regenerate with `turso db tokens create playasmurcia` and update `.env`.
2. **Missing token** — ensure `TURSO_AUTH_TOKEN` is set in `.env` (not the placeholder).

### `Failed query` / missing column

The remote Turso DB is missing a column from the Drizzle schema. Push the schema:

```bash
pnpm drizzle-kit push
# If drizzle-kit has auth issues, use turso CLI:
turso db shell playasmurcia "ALTER TABLE beaches ADD COLUMN column_name TYPE;"
```

### `URL_SCHEME_NOT_SUPPORTED` with `file:` URL

The workerd runtime (Cloudflare Vite plugin) does not support `file:` URLs. Remove any `DATABASE_URL=file:./local.db` from `.env`. Use Turso remote or `turso dev` with an `http://` URL instead. See "Cloudflare Workers runtime constraints" above.

### Route type errors after changes

TanStack Router generates `src/routeTree.gen.ts` automatically. If types are stale, restart the dev server (`pnpm dev`) to regenerate.

### Stale data after JSON edits

If you edit JSON files in `data/`, re-run the migration to sync the database. `pnpm dev` and production read Turso, so target it (see [Keeping remote DB in sync](#keeping-remote-db-in-sync)):

```bash
NODE_ENV=production pnpm tsx --env-file=.env scripts/migrate-to-database.ts
pnpm tsx --env-file=.env scripts/validate-migration.ts
```
