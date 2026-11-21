---
id: content.mobile
title: Mobile and iPhone layout conventions
desc: Viewport units, safe-area insets, touch hover rules and nav behavior that keep the site usable on phones, especially iOS Safari.
status: active
owner: Tom Wild
audience: [agents, engineering]
last_verified: 2026-11-21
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
`PageShell` pads its main column by the left/right insets, fixed heroes use
`left-(--tl-safe-left) right-(--tl-safe-right)` instead of `inset-0`, and fixed
controls (the `SiteNav` badge and panel) add the insets to their offsets.
AppShell already routes its gutters through `--tl-ui-*`, which include them.

Size in-flow blocks with `svh`, not `dvh`. iOS Safari changes `dvh` as its
toolbar collapses, which resizes the block mid-scroll and shifts everything
below it. `dvh` is fine for AppShell's fixed-height scroller because the
document itself never scrolls there.

Put hand-written `:hover` styles behind `@media (hover: hover)` (Tailwind's
`hover:` variant already does). iOS keeps `:hover` on the last tapped element,
so unguarded opacity hovers leave links dimmed after navigation. Use the
`[&_a]:hover:` variant order, not `[&_a:hover]:`, so Tailwind applies the guard.

Navigation on touch:

- `SiteNav` (hero pages): below `lg` the badge is blended with `difference`
  so the white logo stays visible over the hero photo and the plain page. The
  page behind the open panel is scroll-locked, and links get 24px+ tap rows on
  coarse pointers.
- `SiteHeader` (AppShell pages): the header bar sits above the open panel so
  the toggle doubles as the close control, shown as an X on touch. Focus only
  opens the panel when it is keyboard focus (`:focus-visible`), because
  Chromium focuses a tapped button before its click fires.
- AppShell's "Selected" HUD needs the desktop gutter and is hidden below `lg`.

Verify mobile changes in WebKit (Playwright `devices["iPhone 17 Pro"]`), not
only Chromium: it matches iOS Safari's tap focus, hover and scroll-driven
animation behavior. `tests/e2e/app-shell-mobile.spec.ts` guards AppShell width,
HUD and toggle behavior. See [[content.rendering]] for the rendering surfaces.
