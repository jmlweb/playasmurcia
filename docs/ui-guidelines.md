# UI Design Guidelines

How to build the interface with this project's classes and components. [`DESIGN.md`](../DESIGN.md) owns the visual rules and tokens, and [`PRODUCT.md`](../PRODUCT.md) owns the product context. If this file contradicts `DESIGN.md` on a visual rule, `DESIGN.md` wins: fix this file.

Colors, typography, layout, cards, heroes, motion and the look of each component are in `DESIGN.md` only. Do not repeat them here.

## Theme and fonts

- Tokens are Tailwind v4 `@theme` variables in `src/styles.css`. `DESIGN.md` names each token next to its role. Do not add brand colors without a clear reason.
- DM Serif Display (Regular 400 only) and Inter load from Google Fonts. The base rule sets `font-synthesis-weight: none` on `h1` and `h2`, so `font-semibold` and `font-bold` have no effect there and must not be used.

## Heading size tiers

Inner pages follow three sub-tiers for `h1` size:

| Sub-tier          | Size                                                         | Usage                                                                                                                                        |
| ----------------- | ------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------- |
| **Index**         | `text-4xl font-normal tracking-tight text-white sm:text-5xl` | Index/listing pages (`/colecciones`). Uses `font-normal` because DM Serif Display only ships Regular (400) weight.                           |
| **Detail / tool** | `text-3xl font-normal tracking-tight text-white sm:text-4xl` | Detail pages (`/municipios/$slug`, `/colecciones/$slug`) and tool pages (`/explorar`). Uses `font-normal` — same DM Serif Display rationale. |
| **Beach detail**  | `text-3xl font-normal tracking-tight text-white sm:text-5xl` | `/playas/$slug` only (`BeachHero`). The beach name is the page's subject over a full-bleed photo, so from `sm` it takes the index size; on phones it stays at the detail size so the hero keeps room for the conditions line. |

**Structure** (inner pages):

1. Gradient background: `bg-linear-to-br from-ocean-900 via-ocean-800 to-ocean-700`
2. Optional uppercase label: `text-sm font-semibold uppercase tracking-widest text-white`
3. Page title: sized per sub-tier above
4. Optional subtitle: `text-lg text-ocean-200`

Decorative blur circles are optional — use `opacity-20` minimum if present, otherwise remove.

## Heroes and images

- `PageHero` takes `size="home"` for the homepage tier, `tone` (`soft`, `lifted`) for dark photos, and a `breadcrumb` prop rendered above the eyebrow. Subtitles use `text-ocean-100`. `BeachHero` serves `/playas/$slug`.
- Use `ResponsiveImage` for photos. Its default `priority="low"` lazy-loads; pass `high` above the fold only.
- **Photo selection**: heroes, featured slots and collection or municipality covers use photos with `pictureQualityScore` 3 (daylight, water and sand visible). Never pick by data order alone: signposts, high-rise close-ups and backlit silhouettes undersell the coast.
- Write `alt` text that describes the beach or scene.

### Hero files

Fixed heroes live in `public/pictures/` (variants in `optimized/`) and are mirrored to R2 with `pnpm sync:pictures`. To add one, save a JPEG or PNG about 2752px wide as `hero-<page>`, run `pnpm optimize:images`, then sync.

| File                      | Page              | Subject                                                      |
| ------------------------- | ----------------- | ------------------------------------------------------------ |
| `hero.png`                | `/`               | Coast panorama                                               |
| `hero-explorar.png`       | `/explorar`       | Coast panorama                                               |
| `hero-municipios.png`     | `/municipios`     | Coast and mountains; fallback for a municipality with no photo |
| `hero-colecciones.png`    | `/colecciones`    | Coast panorama; fallback for a collection with no score-3 photo |
| `hero-cuando-ir.jpg`      | `/cuando-ir`      | Summer bathers at Cala Flores (copy of `cala-flores-cartagena-3_g.jpg`) |
| `hero-donde-alojarse.jpg` | `/donde-alojarse` | Seafront of Playa de La Ermita, Puerto de Mazarrón (copy of `ermita-mazarron-3_g.jpg`) |
| `hero-gr-92.jpg`          | `/gr-92`          | Calblanque coast above Playa Negrete (copy of `negrete-cartagena-2_g.jpg`) |

Detail pages take a beach photo instead. `/municipios/$slug` uses the best-scored beach of the town. `/colecciones/$slug` uses the collection's cover beach when it is pinned by hand or its `pictureQualityScore` is 3, otherwise the most recommended member with score 3, otherwise `hero-colecciones` (`pickCollectionHeroPicture` in `src/lib/collection-covers.ts`).

## Breadcrumbs

Present on every page except the homepage. On pages with a `PageHero` or `BeachHero` the breadcrumb is rendered **inside the hero**, above the eyebrow (or above the beach name), via the `breadcrumb` prop (`tone="onPhoto"`: `text-sm text-white`, `mb-4`; links underlined with `decoration-white/50`, current item `font-semibold`; solid white, because `white/80` measured 2.6:1 to 3.7:1 over bright sand on desktop heroes). Beach detail keeps the breadcrumb inside its hero even without a photo, over the compact gradient. Only pages with no hero at all place it in the main content area (light background).

**Styling**: `text-sm text-gray-500` with separator `<span className="mx-2" aria-hidden="true">/</span>`. Links use `hover:text-ocean-600 focus-visible:text-ocean-600 focus-visible:underline`. Current page uses `text-gray-600` with `aria-current="page"`.

**Spacing** (pages with no hero): `pt-6` (24px) above the breadcrumb and `mb-8` below it, before main content. Inside a hero the breadcrumb follows the hero's own padding and the `mb-4` above.

**Depth**: Mirror the site hierarchy. Examples:

- `/municipios/cartagena` → Inicio / Municipios / Cartagena
- `/playas/playa-x` → Inicio / {Municipality} / {Beach name}
- `/colecciones/slug` → Inicio / Colecciones / {Collection title}
- `/explorar` → Inicio / Explorar playas

## Buttons and links

- Primary: `rounded-full bg-ocean-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-ocean-700`, with no shadow. It is the only filled button.
- Secondary: the bordered pill in [Back navigation links](#back-navigation-links), or a text-only link.

### Back navigation links

Pages that are children of an index (e.g. `/colecciones/$slug` → `/colecciones`) include a bottom back-link:

- Position: `mt-12 text-center` below the main content
- Style: **bordered pill button** — `border-ocean-200 text-ocean-600 hover:bg-ocean-50 hover:text-ocean-700 inline-flex items-center gap-1.5 rounded-full border px-5 py-2.5 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ocean-500 focus-visible:ring-offset-2 focus-visible:outline-none`. The pill button provides better affordance and visual consistency than a plain text link.
- Copy: Use the pattern `← Volver a {section}` consistently (e.g. "← Volver a colecciones", "← Volver a municipios"). Do not mix with "Ver todos/as" or other verbs.

### Focus states

Two patterns, applied consistently:

| Element type                           | Focus style                                                                                                |
| -------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Buttons, cards, interactive containers | `focus-visible:ring-2 focus-visible:ring-ocean-500 focus-visible:ring-offset-2 focus-visible:outline-none` |
| Inline text links                      | `focus-visible:text-ocean-600 focus-visible:underline focus-visible:outline-none`                          |

Always use `focus-visible` (not `focus`) to avoid showing focus rings on mouse clicks.

On dark chrome, use `darkFocusRing` from `src/components/layout/focus-ring.ts`.

## Icons

- Functional icons are SVG on `currentColor`, all outline or all filled within one set. Emoji are acceptable only inside prose.

### Service amenity icons (`ServiceIcon`)

- **Lookup key**: The SVG map for services must be keyed by **`service.id`** (stable string id from the database / `data/services.json`, e.g. `chiringuito`, `wheelchair-ramp`). That id selects the correct outline icon in the UI.
- **`icon` field**: Treat the stored `icon` value as **legacy** (historical emoji or migration artifacts). Use it only as a fallback when no SVG exists for the id — never assume `icon` matches the map keys.
- **User-visible text**: Always show the service **`name`** in the page language next to the icon, never a raw id.

## Motion

- Prefix hover transforms with `motion-safe:`. Every keyframe animation in `src/styles.css` needs a `prefers-reduced-motion: reduce` override.
- Cards: `motion-safe:hover:-translate-y-1 hover:shadow-lg hover:ring-ocean-200 duration-500`, with `motion-safe:group-hover:scale-105` on the photo. Compact rows: `hover:shadow-md hover:ring-ocean-300 duration-200`, with no lift.
- Prefer CSS over JavaScript for animation and responsive layout.

## Accessibility

- Keep the heading order (`h1` > `h2` > `h3`) with no skipped level, and exactly one `<main>` per page.
- Use semantic elements (`nav`, `main`, `section`, `article`) and prefer native HTML over custom components.
- Every interactive element works with the keyboard and is at least 44px tall on touch screens (`pointer-coarse:min-h-11`).

## Error and not-found pages

Pages such as **404 Not Found** or route-level **not found** often sit on the default **`sand-50`** page background (same as the main shell). Light ocean tints (**`ocean-100`–`ocean-300`**) on that background fail WCAG contrast for text, including large display numerals.

- **Display codes** (e.g. “404”): use **`text-gray-900`** or **`text-ocean-800` / `text-ocean-700`** — same emphasis band as empty-state titles.
- **Primary heading** (e.g. “Página no encontrada”): **`text-gray-900`** with clear hierarchy above body copy.
- **Supporting copy**: **`text-gray-500`** or **`text-gray-600`**; links and buttons follow normal button/link tokens (`ocean-600`, etc.).
- **Consistency**: Error and not-found layouts should feel related to `EmptyState` (`src/components/ui/empty-state.tsx`) (spacing, typography scale) without reusing illegible hero-style pale blues on light sand.

## Site footer

- Each count comes from the data, never hard-coded, and carries its unit in an `aria-label` ("Cartagena, 69 playas"). Collections with no beaches are dropped.
- Column labels are `<p>` elements, not `h2`. Municipios and Colecciones are `<nav aria-labelledby>` landmarks.
- The phone disclosures are native `<details>` sharing one `name`. From `sm` up, `.footer-disclosure` in `src/styles.css` keeps them open through `::details-content`.
- Every footer `Link` sets `activeOptions={{ exact: true, includeSearch: false }}`. URLs with unknown parameters (`fbclid`, `utm_*`) get the bare URL's cached HTML and must hydrate to the same `aria-current`.

## Data in the UI

Editorial JSON and the database store **machine-oriented** values (English enums, internal codes, slugs). The site’s **public UI and metadata** are in **Spanish and English** (see [AGENTS.md](../AGENTS.md) — spelling and orthography).

- **Do not render raw schema values** in labels or paragraphs when they are not end-user text — for example: compass **`orientation`** (`east`, `northeast` → **Este**, **Noreste**), **`waves`** enums, **`bestSeason`** keys, or similar. Map them through a small shared dictionary or helper at the presentation layer.
- **Meta titles and descriptions**: Use correct Spanish spelling and accents (e.g. **Colección**, not `Coleccion` in user-visible strings and `<title>` / `description` where applicable).
- **Single source of truth**: Prefer one mapping module or table per domain (orientation, seasons, wave labels) so listing pages, beach detail, and future tools stay aligned.

## Performance

- Avoid layout shifts: give images and late data explicit dimensions or reserved space.
- Lazy load images and heavy components below the fold.
- Check layouts at 375px, 768px and 1280px.
