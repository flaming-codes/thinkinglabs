---
title: SvelteKit RuneLayer
status: alive
started: 2026-03-28
current_question: "Can a SvelteKit app get a useful CMS without adopting a separate runtime, framework, or admin server?"
help_welcome: "Useful pressure here is practical: Payload parity gaps that matter, SvelteKit integration edge cases, admin workflows that feel underpowered, and storage/auth boundaries that should be sharper before v1."
links:
  repo: https://github.com/flaming-codes/sveltekit-runelayer
related_thoughts: []
related_claims: []
tags: [sveltekit, svelte, cms, typescript, drizzle, libsql, better-auth, admin-ui, open-source]
---

SvelteKit RuneLayer (`@flaming-codes/sveltekit-runelayer`) is a pre-v1 CMS package built to run directly inside SvelteKit apps. Rather than running a separate service or forcing the host app into another framework, it runs in the existing Node process and supplies schema-driven collections and globals, request-scoped query APIs, auth, persistence, file storage, hooks, and an admin UI. Because it is still pre-v1, the package is usable and tested while its API keeps settling around the core CMS contract.

TypeScript collection definitions are the single source of truth, driving generated Drizzle tables, libsql storage, access-controlled CRUD, admin rendering, globals, versions, uploads, and the host app's drizzle-kit migrations. Better Auth handles authentication, wrapped inside SvelteKit request handling with role checks, anti-spoofing headers, and deny-by-default access rules. The example app in `apps/web` runs a full marketing site and its admin UI on the same content model (covering public pages, site chrome, pricing, docs, changelog content, and seeded data) so authoring and rendering stay aligned.

The goal is borrowing the practical parts of Payload's vocabulary (collections, globals, fields, access control, hooks, uploads, drafts, and versions) and translating them cleanly into SvelteKit, Drizzle, libsql, Better Auth, and host-managed migrations without turning RuneLayer into a second framework. The result should be a predictable, embeddable CMS layer where the host app stays in charge.
