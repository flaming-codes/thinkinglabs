---
id: content.reeded-glass
title: Reeded glass layouts
desc: How the photo pane, the title that passes through its edge and the page grids work, and how to add a photo.
status: active
owner: Tom Wild
audience: [agents, engineering]
last_verified: 2026-12-31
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

Every page is paper on the left and one photo behind fluted glass on the right.
The page heading starts on the paper and passes through the edge of the glass.
`reeded.css` hangs all columns off three lines: page margin, `--tl-text-left`
(titles and running text) and `--tl-pane-left` (edge of the glass). Reading text
stays at `--tl-measure` (35rem, 17px); facts get the column left of it. On the
landing page the title and the edge both stand in the middle of the screen.

## Two versions of the glass

`GlassStage` renders a plain `<img>` with flutes drawn in CSS. That version is
complete by itself: it stays without JavaScript or a graphics device, in forced
colors, with `prefers-contrast: more` and in data-saver mode. Where possible
`mountReededGlass` draws the live version (three.js TSL, WebGPU with WebGL 2 as
fallback) and sets `data-glass="live"` on `<html>`. It draws only while something
moves. With reduced motion there is no parallax and changes are instant.

The heading is always real text. The live version clips it at the edge and
draws the rest into the glass (`data-glass-title` bends with the flutes; small
print marked `data-glass-note`, such as the landing tagline, is drawn straight), so it must stay readable there: white or ink is
chosen per photo (`sceneIsBright`), and the photo is dimmed or lifted right
behind the letters. The plain version uses `--tl-title-veil` for the same job.
Keep at least 3:1 when changing either.

Links with `data-glass-scene="<sceneId>"` turn the flutes to that page's photo on
hover and focus. The page must list the photo in `scenes`.

## Adding a photo

A photo works without layers. For depth, add it to `scripts/scenes/recipes.json`
and run `pnpm scenes <photo>` on a Mac (it uses Apple's Vision framework). It
writes `-plate.webp` and `-key.webp` under `src/assets/scenes/` and refreshes
`scene-data.json` (focus, tone) and `scene-previews.json`. Commit the output.
See [[content.hero-images]] for where photos live and [[content.mobile]] for
phone rules.
