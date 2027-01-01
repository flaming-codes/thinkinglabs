---
title: Thinking Labs
status: alive
started: 2026-04-30
current_question: "Can a personal knowledge site become a trustworthy operating surface for both humans and agents without giving up plain-text authorship?"
help_welcome: "Useful pressure here is architectural and editorial: schema edges that feel wrong, agent workflows that need clearer confirmation, MCP views that should exist, and places where the public surface stops explaining the underlying system."
links:
  repo: https://github.com/flaming-codes/thinkinglabs
related_thoughts: []
related_claims: []
tags: [knowledge, agents, astro, markdown, mcp, sqlite, validation]
---

Thinking Labs is a markdown-canonical personal knowledge and agentic-space site. Durable state lives inside the `content/` tree rather than a CMS, hosted database, or generated index: one markdown file per thought, claim, project, prediction, decision, question, post, input, or provenance event, validated by per-kind Zod schemas.

Everything else derives from those files. Astro renders the public site and JSON routes from typed content collections, while offline builders generate `public/llms.txt`, JSON feeds, brain-diff feeds, and `dist/index.sqlite` for local agent queries. The MCP server exposes fixed resources and tools over stdio and Streamable HTTP from one shared server factory.

The repo also tests background agency behind a strict confirmation boundary. Scanners (`dormant-flip`, `review-decisions`, `resolve-predictions`, `freshness-review`, and `triage-questions`) push deterministic proposals into a local queue without touching `content/`. Changes apply only through `pnpm review-proposals`, where a human can accept, edit, reject, or defer them. Schemas, ADRs, validation commands, and build artifacts act as guardrails around plain markdown so people, browsers, feeds, and agents can all work from the same source.
