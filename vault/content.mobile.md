---
id: content.mobile
title: Mobile and iPhone layout conventions
desc: Viewport units, safe-area insets, touch hover rules and nav behavior that keep the site usable on phones, especially iOS Safari.
status: active
owner: Tom Wild
audience: [agents, engineering]
last_verified: 2026-12-31
ttl_days: 180
layer: content
code_refs:
  - file: src/frontend/thinkinglabs-ui/lib/page-lifecycle.ts
    symbol: onPageReady
    kind: function
    namespace: value
tags: [content, rendering, mobile, ios]
---

# Mobile and iPhone layout conventions

The shared layout sets `viewport-fit=cover`, so pages draw under the notch,
Dynamic Island and home indicator. Keep text and controls inside the safe area
with the `--tl-safe-top|right|bottom|left` tokens from `styles.css`:
`reeded.css` builds them into `--tl-page-margin`, `--tl-page-edge` and
`--tl-page-top`, which every layout and the `SiteNav` controls use.

Size in-flow blocks with `svh`, not `dvh`. iOS Safari changes `dvh` as its
toolbar collapses, which resizes the block mid-scroll and shifts everything
below it. The document is the scroller
on every page. The live glass is a fixed layer sized with `lvh`.

Put hand-written `:hover` styles behind `@media (hover: hover)` (Tailwind's
`hover:` variant already does). iOS keeps `:hover` on the last tapped element,
so unguarded opacity hovers leave links dimmed after navigation. Use the
`[&_a]:hover:` variant order, not `[&_a:hover]:`, so Tailwind applies the guard.

On phones text scrolls below the fixed "Menu" button. A sticky `::before` with the
page color fades it out first; the block it belongs to needs at least `--tl-fade`
of empty space above its text, or the fade covers the first line at rest.

`SiteNav` is one 44px button with its own solid background, so it reads the same
over any photo. It opens a native popover: it works without script, closes on
Escape and returns focus. Its script only makes the page behind it `inert`.

Verify mobile changes in WebKit (Playwright `devices["iPhone 17 Pro"]`), not
only Chromium: it matches iOS Safari's tap focus, hover and scroll-driven
animation behavior. `tests/e2e/phone-layout.spec.ts` guards page width and the
menu by touch, `tests/e2e/site-menu.spec.ts` the menu by keyboard.
See [[content.rendering]] for the rendering surfaces.
