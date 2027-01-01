---
id: content.reeded-glass
title: Reeded glass layouts
desc: How the photo pane, the title that passes through its edge and the page grids work, and how to add a photo.
status: active
owner: Tom Wild
audience: [agents, engineering]
last_verified: 2027-01-01
ttl_days: 180
layer: content
code_refs:
  - file: src/frontend/thinkinglabs-ui/lib/reeded-glass.ts
    symbol: mountReededGlass
    kind: function
    namespace: value
  - file: src/frontend/thinkinglabs-ui/lib/glass-shader.ts
    symbol: createGlassPasses
    kind: function
    namespace: value
  - file: src/frontend/thinkinglabs-ui/lib/scenes.ts
    symbol: resolveScene
    kind: function
    namespace: value
tags: [content, rendering, images, accessibility]
---

# Reeded glass layouts

Every page opens the same way: one photo behind fluted glass fills the left half of
the screen in an 8px frame of paper, and the small page heading stands on the edge
of the glass, half in front of the photo and half on the paper. What belongs to the
page (links, an introduction, facts) stands at the foot of the glass, right of it.

All other text shares one column, `--tl-column`, that starts just right of the glass
and carries on below the first screen. Headings stand on top of their text in that
column, never in a column of their own. There are no divider lines anywhere: use
space and `--tl-muted` instead. `PageShell`'s `layout` sets the rest:

- `home`: the landing page, with one type size for everything but the heading.
- `list`: the pane stays in place while the entries scroll beside it.
- `read`: every document; the pane leaves with the first screen.
- `canvas`: full-screen tools without a photo.

On phones the first screen keeps the edge in the middle, and the column below it is
as wide as the screen. Reading text stays at `--tl-measure` (34rem, 16px). Nothing
is set below 13px.

## Two versions of the glass

`GlassStage` renders a plain `<img>` with flutes drawn in CSS. That version is
complete by itself: it stays without JavaScript or a graphics device, in forced
colors, with `prefers-contrast: more` and in data-saver mode. Where possible
`mountReededGlass` draws the live version (three.js TSL, WebGPU with WebGL 2 as
fallback) and sets `data-glass="live"` on `<html>`. It draws only while something
moves. With reduced motion there is no parallax and changes are instant.

The heading is always real text. Once the live version has faded in, the page
clips the heading at the edge and the glass draws the covered part
(`data-glass-title` bends with the flutes, less so the smaller it is; small print
marked `data-glass-note`, such as the landing tagline, is drawn straight). It must
stay readable there without any shadow or patch behind the letters. Three settings
per photo in `scripts/scenes/recipes.json` see to that: `focus` picks a crop that is
calm at the right edge, halfway down; `ink` sets the letters in ink instead of white;
`exposure` scales the light of the whole photo. Headings are small, so check that
they reach 4.5:1 at desktop, tablet and phone size in both themes.

Links with `data-glass-scene="<sceneId>"` turn the flutes to that page's photo on
hover and focus. The page must list the photo in `scenes`.

## Adding a photo

A photo works without layers. For depth, add it to `scripts/scenes/recipes.json`
and run `pnpm scenes <photo>` on a Mac (it uses Apple's Vision framework). It
writes `-plate.webp` and `-key.webp` under `src/assets/scenes/` and refreshes
`scene-data.json` (focus, ink, exposure) and `scene-previews.json`. Commit the output.
See [[content.hero-images]] for where photos live and [[content.mobile]] for
phone rules.
