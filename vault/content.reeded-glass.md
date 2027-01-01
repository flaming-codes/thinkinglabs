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

Every page is one photo behind fluted glass in an 8px frame of paper, small type
and much empty space. The small page heading stands on the edge of the glass,
half in front of the photo and half on the paper. `PageShell`'s `layout` decides
where the pane stands:

- `home`, `list`: left half of the screen. A listing starts below the first
  screen and scrolls beside the pane, which stays in place.
- `read`: left three quarters, for documents. Facts and text follow below it.
- `side`: right half, for pages with an introduction (`deck`), which stands on the
  left. `DetailPage` picks it whenever it gets a `deck`.

On phones the pane spans the screen with the heading in its lower left corner;
only the landing page keeps its edge in the middle.

`reeded.css` hangs all columns off `--tl-page-margin`, `--tl-text-left` (running
text) and `--tl-edge` (the side of the pane that the heading crosses). Reading
text stays at `--tl-measure` (34rem, 16px). Nothing is set below 13px.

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
stay readable there: letters are white, or ink where the photo is bright at every
spot a heading can stand (`sceneIsBright`, measured by `tone` in
`scripts/scenes/layers.mjs`), and a soft patch dims or lifts the photo behind
them. The plain version uses `--tl-title-veil` for the same job. Headings are
small, so keep at least 4.5:1 when changing either.

Links with `data-glass-scene="<sceneId>"` turn the flutes to that page's photo on
hover and focus. The page must list the photo in `scenes`.

## Adding a photo

A photo works without layers. For depth, add it to `scripts/scenes/recipes.json`
and run `pnpm scenes <photo>` on a Mac (it uses Apple's Vision framework). It
writes `-plate.webp` and `-key.webp` under `src/assets/scenes/` and refreshes
`scene-data.json` (focus, tone) and `scene-previews.json`. Commit the output.
See [[content.hero-images]] for where photos live and [[content.mobile]] for
phone rules.
