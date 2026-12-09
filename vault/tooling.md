---
id: tooling
title: Tooling
desc: Vite+, pnpm, and validation commands used in this repository.
status: active
owner: Tom Wild
audience: [agents, engineering]
last_verified: 2026-12-09
ttl_days: 180
layer: tooling
tags: [tooling, validation]
---

# Tooling

The project uses Node `>=22.19.0`, pnpm `10.33.2`, and Vite+ through the global
`vp` CLI. Run `vp install` after pulling remote changes.

pnpm workspace-level install policy lives in `pnpm-workspace.yaml`. Keep native
build approvals there (`allowBuilds` / `onlyBuiltDependencies`), use `overrides`
there for security-pinned transitive dependency floors, and maintain any pnpm
package patches via `pnpm patch` / `pnpm patch-commit`. Astro's npm font provider
handles local `file://` URLs directly as of Astro 7.4.14.
`better-sqlite3` 13 ships platform prebuilds, so its inferred pnpm build script
is disabled; a clean Node 22 install must be able to load its bundled binary.

`pnpm verify` is the normal local gate for code changes: it cleans, typechecks,
runs `vp check`, runs `pnpm semantic:check`, regenerates `vault/HIERARCHY.md`,
`vault/.semantic-layer/code-refs.json`, and `vault/.semantic-layer/vault.sqlite`
via `pnpm semantic:index`, builds, checks structured data, and runs Vitest. For
read-only tasks, prefer `pnpm semantic:check` because `pnpm semantic:index`
writes generated vault artifacts.

The mandatory individual gates remain `pnpm format`, `pnpm lint`,
`pnpm typecheck`, and `pnpm test`; Harness-source changes also require
`pnpm harness apply`. Tooling claims are grounded in `package.json`,
`vite.config.js`, and `semantic-layer.config.json`.
