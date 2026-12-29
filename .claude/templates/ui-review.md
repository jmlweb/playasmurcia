# UI Review Workflow

**Before starting:** Read [AGENTS.md](../../AGENTS.md) — _Reports, UI reviews, and audits (mandatory for agents)_. Tasks link directly to markdown paths.

## Phase 0: Verify Server

Fetch `http://localhost:3000` — if the request fails, tell the user to start the dev server (`pnpm dev`) and **stop**.

### Screenshots: Playwright only (mandatory)

All **visual evidence** for this workflow must come from **Playwright**, via the repo script — not from `curl`, static HTML dumps, or IDE browser MCP alone.

- **Implementation**: [`scripts/screenshot.ts`](../../scripts/screenshot.ts) launches **Chromium** (`playwright` package) against `http://localhost:3000`, waits for `networkidle`, then writes PNGs.
- **Per audited page**, run **both** commands (desktop default viewport 1280×800, mobile 375×812 with `--mobile`) with `--full-page`, then **read the image files** (e.g. with the image read tool) before writing directives.
- **`curl` / HTML fetch** (Phase 2 step 4) is optional and **supplementary** — it does not replace Playwright screenshots.
- If Playwright fails (browser not installed, etc.), run `pnpm exec playwright install chromium` from the project root and retry; only if it still fails, document the error and stop rather than faking a visual audit.

## Phase 1: Discover Pages

Read `src/routes/` to build a page inventory. Select **one representative URL per route type**:

| Route Type          | File                                                                                | Example URL                    |
| ------------------- | ----------------------------------------------------------------------------------- | ------------------------------ |
| Homepage            | `src/routes/index.tsx`                                                              | `/`                            |
| Beach detail        | `src/routes/playas/$slug.tsx`                                                       | Pick a beach with a photo      |
| Municipality list   | `src/routes/municipios/index.tsx`                                                   | `/municipios`                  |
| Municipality detail | `src/routes/municipios/$slug.tsx`                                                   | Pick one with multiple beaches |
| Collection index    | `src/routes/colecciones/index.tsx`                                                  | `/colecciones`                 |
| Collection detail   | `src/routes/colecciones/$slug.tsx`                                                  | Pick one                       |
| Explorer            | `src/routes/explorar/index.tsx`                                                     | `/explorar`                    |
| Guide landing       | `src/routes/cuando-ir.tsx`, `src/routes/donde-alojarse.tsx`, `src/routes/gr-92.tsx` | Pick one, e.g. `/cuando-ir`    |

To pick dynamic slugs, query the database or read the data to find good examples (beaches with photos, municipalities with several beaches, etc.).

Present the page list to the user and ask for confirmation before proceeding.

## Phase 2: Audit Each Page

For each page in the list, sequentially:

1. **Read the source** — route file + every component it imports
2. **Read `docs/ui-guidelines.md`, `DESIGN.md`, `.impeccable/design-full.md` and `PRODUCT.md`** (first iteration only, then reference as needed). Report any contradiction between them as a cross-cutting finding
3. **Read `src/styles.css`** for theme tokens (first iteration only)
4. **Fetch the rendered page** from localhost:3000 to see the actual HTML output
5. **Take Playwright screenshots** via `scripts/screenshot.ts` (see _Screenshots: Playwright only_ above). Required commands per page:
   ```bash
   pnpm tsx scripts/screenshot.ts /path --out /tmp/ui-review-{page-name}.png --full-page --scroll
   pnpm tsx scripts/screenshot.ts /path --out /tmp/ui-review-{page-name}-mobile.png --mobile --full-page --scroll
   ```
   `--scroll` walks the page before the capture. Without it, lazy images and scroll-reveal sections below the fold come out blank.
   Read the PNG outputs to visually inspect the page before drafting the directive.
6. **Run the design detector** on the rendered page, at both widths, one scan at a time:
   ```bash
   .github/skills/impeccable/scripts/impeccable detect --json --viewport 1280x800 'http://localhost:3000/path'
   .github/skills/impeccable/scripts/impeccable detect --json --viewport 375x812 'http://localhost:3000/path'
   ```
   Treat its output as leads, not verdicts: confirm each one in the screenshots, and drop those that `DESIGN.md` sanctions (sand background, teal gradients, tracked eyebrows). It supplements the Playwright evidence and does not replace it.
7. **Produce a Design Directive** following the format in the agent definition (Critical / Important / Refinement / What Works Well)
8. **File the directive** with `flowstate report-create --type finding --body -` (title: page name); it lands in `.backlog/reports/pending/`

### Rules During Audit

- Be granular: exact values, exact ratios, exact measurements
- Be consistent: if you flag something on one page, flag it everywhere
- Track **cross-cutting issues** (problems that appear on multiple pages) in a separate report titled "Cross-cutting"
- Do NOT implement any code changes
- Do NOT update guidelines yet (that's Phase 4)

## Phase 3: Generate Backlog Tasks

After all pages are reviewed:

1. **Read all review files** from `.backlog/reports/pending/RPT-*.md`
2. **Group findings** into coherent tasks:
   - Cross-cutting issues → one task per theme (e.g., "Fix contrast across all pages", "Standardize card spacing")
   - Page-specific issues → one task per page if enough Critical/Important items, otherwise bundle similar pages
3. **Check existing tasks** with `/flowstate:overview` to avoid duplicates; flowstate assigns the next `TSK-NNN` id
4. **Triage** each audited directive (including the cross-cutting one): `flowstate report-move RPT-NNN --status triaged --task-id TSK-NNN`. If only part of a report was turned into tasks, split it into separate reports first, then triage the covered parts.
5. **Create tasks** with `/flowstate:add-task` (lands in `.backlog/tasks/pending/`):
   - Tag: `styling`
   - Priority: `P2` for Critical items, `P3` for Important/Refinement
   - Acceptance criteria: derived directly from the design directives
   - Include a reference to the review file: `See .backlog/reports/complete/RPT-NNN-{slug}.md for full directive`
6. **Check the index** — flowstate updates `.backlog/tasks/index.md`; run `flowstate index-rebuild` if it looks stale
7. **Present a summary** to the user: tasks created, priority breakdown, estimated scope

## Phase 4: Update Guidelines

1. **Review all directives** for patterns that reveal gaps or outdated rules in `DESIGN.md` (visual rules) and `docs/ui-guidelines.md` (implementation)
2. **Propose updates** to the user — show what you want to add/change and why
3. **After user approval**, update the file that owns each rule. Do not repeat a rule in both

## Phase 5: Cleanup

1. Confirm backlog-linked directives live under `.backlog/reports/complete/` and every task links to the correct path (search the repo if anything was renamed)
2. Summarize the full review:
   - Total issues found (Critical / Important / Refinement)
   - Tasks created
   - Guidelines updated (yes/no, what changed)
   - Top 3 highest-impact changes recommended

## Output

End with:

```
UI_REVIEW_COMPLETE
Pages reviewed: N
Issues found: X critical, Y important, Z refinement
Tasks created: TSK-NNN, TSK-NNN, ...
Guidelines updated: yes/no
```
