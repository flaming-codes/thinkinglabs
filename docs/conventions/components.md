# Component conventions

The codebase has two component tiers with distinct roles. Put new work in the right tier; do not mix them.

## Infrastructure layer: `src/components/`

This directory holds head/SEO helpers that are kind-agnostic and have no visual presentation logic:

- **`JsonLd.astro`** - injects a `<script type="application/ld+json">` block. Used by `src/layouts/ThinkinglabsUiPage.astro`.
- **`PwaHead.astro`** - injects PWA manifest links and theme-color meta. Used by `src/layouts/ThinkinglabsUiPage.astro`.

Do not add visual UI components here. If a component affects the page's rendered appearance, it belongs in the design-system layer below.

## Design-system layer: `src/frontend/thinkinglabs-ui/components/`

All visual UI components live here. The key building blocks are:

- **`PageShell.astro`** - the page frame: header, glass stage and `<main>`. Its `layout` prop picks the grid (`read`, `list`, `home`, `canvas`).
- **`GlassStage.astro`** - the photo behind reeded glass. Renders a plain `<img>` with drawn flutes and a JSON config; `lib/reeded-glass.ts` swaps in the live version where it can run.
- **`SiteNav.astro`** - the site header: a solid icon button that opens a native popover. The menu covers the page and holds one plain list, with home as its first entry.
- **`DetailPage.astro`** - title, text and link groups for any reading page. The `deck` stands at the foot of the first screen, the facts (`DetailFacts.astro`) below it. `hero="wide"` runs the photo across the whole screen (thoughts). `body="article"` sets the slot as one column of text, `body="sections"` leaves `.tl-row` sections to the page, `body="wide"` gives tools and tables more room.
- **`EntityDetail.astro`** - wraps `DetailPage.astro` and adds entity-facing relation prop names. Use only for content-kind detail pages backed by repository source data.
- **`HalfHeroLayout.astro`** - listing layout: entries scroll on the paper, the glass stands still beside them. The `facts` slot comes first below the first screen; `hero="wide"` works as on `DetailPage`.
- **`EntityFacts.astro`** - renders a `<dl>` of facts for the block below the first screen.
- **`EntitySection.astro`** - a heading in the left column with its content on the text line.
- **`MetricTile.astro`** - a labeled metric display tile.
- Other components (`CalibrationChart`, `NetworkGraph3D`, etc.) - domain-specific visualizations and interactive elements.

Layout and type live in `src/frontend/thinkinglabs-ui/reeded.css`; colors and other tokens in `styles.css`. Compose pages from the shared classes there (`.tl-row`, `.detail-prose`, `.tl-note`, `.tl-lines`, `.tl-entries`, `.tl-field`, `.tl-button`) before writing scoped styles. See `vault/content.reeded-glass.md` for how the glass works and how to add a photo.

Page compositions live in `src/frontend/thinkinglabs-ui/pages/` (named `*PageComposition.astro`). These are the assembled page layouts that `src/pages/**/*.astro` route files delegate to.

Entity detail hero images are resolved outside frontmatter by local asset convention: place `src/assets/<kind>/<slug>.<ext>` next to the content route shape. Supported extensions are `avif`, `webp`, `png`, `jpg`, and `jpeg`, with earlier formats taking precedence. Detail pages and OG images share this convention and fall back to `src/assets/hero.<ext>` using the same precedence.

## Rules

- Components must stay thin and kind-agnostic. Per-kind logic (for example, grouping projects by status, splitting predictions into pending vs resolved) lives in the page file or a `src/lib/<kind>.ts` helper, never in a component.
- Reach for an existing `EntityDetail`/`EntityFacts`/`EntitySection` composition before introducing kind-specific markup.
- Keep new generic layout behavior in the `Detail*` family so entity and non-entity pages share one implementation.

## Propose-then-curate UX primitives

Any "agent proposes, human confirms" workflow builds on three shared primitives: `runReview` (`src/lib/review-cli.ts`) for the keystroke loop, `editInEditor` (`src/lib/editor.ts`) for editor-mediated mutations, and `patchFrontmatter` (`src/lib/frontmatter.ts`) for writing frontmatter fields back to a content file. New scripts register their own action vocabularies against `runReview`; they do not reimplement the loop, raw-mode guard, or test-injection seam. Background agents (see ADR-009) write proposals to the queue; the same review-cli primitives drain it interactively. See ADR-008 for the rationale.
