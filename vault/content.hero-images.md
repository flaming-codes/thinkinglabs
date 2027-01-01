---
id: content.hero-images
title: Entity hero images
desc: Convention-based local assets for content detail heroes and OG detail cards.
status: active
owner: Tom Wild
audience: [agents, engineering]
last_verified: 2026-12-31
ttl_days: 180
layer: content
code_refs:
  - file: src/lib/hero-assets.ts
    symbol: resolveHeroSource
    kind: function
    namespace: value
  - file: src/frontend/thinkinglabs-ui/lib/entity-hero.ts
    symbol: resolveEntityHero
    kind: function
    namespace: value
  - file: src/pages/og/[...slug].png.ts
    symbol: getStaticPaths
    kind: const
    namespace: value
tags: [content, rendering, images]
---

# Entity hero images

Entity detail heroes are resolved by local asset convention, not frontmatter.
Add `src/assets/<kind>/<slug>.<ext>` where `<kind>` is the route folder and
`<slug>` is the content file slug.

Supported extensions are `avif`, `webp`, `png`, `jpg`, and `jpeg`, in that
precedence order. Missing per-entity assets fall back to `src/assets/hero.<ext>`
using the same extension precedence.
The rendered detail page and generated OG detail image share the same convention
and extension order.

Generated OG detail cards keep the hero-photo composition but set the title in a
large responsive type scale over a dark left-side wash so social thumbnails stay
legible for modestly long titles.

Photos on the site sit behind reeded glass and can carry depth layers; see
[[content.reeded-glass]].
