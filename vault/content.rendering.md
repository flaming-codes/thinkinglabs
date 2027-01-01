---
id: content.rendering
title: Rendering surfaces
desc: Astro pages and machine-readable surfaces render from typed content collections.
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
  - file: src/lib/surfaces.ts
    symbol: SURFACES
    kind: const
    namespace: value
  - file: src/lib/agent-metadata.ts
    symbol: agentMetadataForContent
    kind: function
    namespace: value
  - file: src/lib/llms-full.ts
    symbol: generateLlmsFullTxt
    kind: function
    namespace: value
  - file: src/frontend/thinkinglabs-ui/lib/webmcp.ts
    symbol: initWebMcp
    kind: function
    namespace: value
tags: [content, rendering, surfaces]
---

# Rendering surfaces

Astro pages, JSON APIs, Markdown route variants, feeds, `llms.txt`, `llms-full.txt`,
and MCP resources are projections of source content and registries. The rendered site
does not read `dist/index.sqlite`.

The static `/openapi.json` describes the read-only JSON collection exports.
It derives operations from `KIND_REGISTRY` and response frontmatter from the
same Zod output schemas as the collections.

New public pages or data surfaces should be represented in `SURFACES` when they
need to appear in navigation, `llms.txt`, or agent-facing inventories. The home and agent guide link to the public API and MCP developer docs. Public Markdown siblings are served at explicit `.md` URLs under [[deployment]].

Agent-facing derived metadata is centralized in `src/lib/agent-metadata.ts`.
Do not hand-author token counts in frontmatter. JSON APIs, Markdown detail
envelopes, MCP responses, and UI copy-for-AI affordances should reuse the
shared helper and the `.md` route convention. The single-file `/llms-full.txt`
corpus provides a unified Markdown ingestion surface generated from content.

Browser agents in Chromium can discover client-side tools natively via WebMCP
imperative registration (`document.modelContext` and `navigator.modelContext`)
and declarative `<form toolname="...">` elements, exposing content search, markdown extraction,
and contact preflighting with zero overhead on non-supporting runtimes.

Offline PWA support is provided through `/offline`, precached shell assets in `sw.js`,
installable app manifest shortcuts, and automated screenshot recreation via `pnpm pwa:screenshots`.

The static site keeps Astro's hash-based CSP enabled and keeps route CSS
external with `build.inlineStylesheets: "never"`. Do not add
`<ClientRouter />` to the shared layout while CSP is enabled; Astro's CSP
support does not support the client router runtime. Browser scripts that need
setup should compose through `onPageReady(...)` so they run on normal MPA page
loads and remain compatible with Astro lifecycle events if a router is ever
introduced behind a matching CSP strategy.

The noindex `/cv` route is a purpose-built, three-chapter editorial composition.
Its opening sets a half-screen portrait beside a short statement; the Trajectory
and Practice chapters pair a large title with a narrow reading column. It keeps
light paper in the dark theme. Each screen chapter becomes one A4 page in print, and the
print action removes site navigation and screen controls.

The layouts and the glass behind the page titles are described in
[[content.reeded-glass]]. Phone and iOS Safari layout rules (safe areas, `svh`, touch hover, nav
behavior) live in [[content.mobile]].
