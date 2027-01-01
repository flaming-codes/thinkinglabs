---
title: Flamli
status: alive
started: 2026-03-31
current_question: "Can a chat-native agent safely grow its own tool surface while keeping identity, policy, terminal access, and scheduling explicit?"
help_welcome: "Useful pressure here is practical: safer mutation approvals, better Slack workflows, and clear boundaries around when an agent may touch the local machine."
links:
  repo: https://github.com/flaming-codes/flamli
related_thoughts: []
related_claims: []
tags: [agents, ai, deno, slack, automation, self-hosting]
---

Flamli is a self-hosted chat agent built to live directly inside Slack and Discord rather than using them as notification sidecars. What sets it apart is its focus on identity, policy, memory, scheduling, and a carefully bounded ability to edit its own skills.

It runs on Deno 2 with TypeScript, Hono, the Vercel AI SDK, Ollama support, Slack Bolt, Zod, Deno KV, and optional Redis. Its HTTP surface covers health checks, readiness, and webhooks for Slack and Discord, while the core logic sits behind it in adapter handling, caller-scoped state, scheduler dispatch, and per-turn tool assembly. Flamli treats agency as something to make predictable enough to trust: mutation tools can write, delete, and roll back skills only through explicit policy gates, optional terminal access runs non-interactively inside a dedicated workdir, and recurring scheduled turns or shell commands stay visible instead of disappearing inside chat transcripts.

Right now it behaves more like a runtime than a finished product. Slack Socket Mode powers local testing, Discord runs over webhooks, state lives in Deno KV or Redis, and generated skills load dynamically from `skills/`. Still ahead are human approval UIs for mutating tools, richer progress streaming, additional adapters, and a heavier secondary harness for code-editing work, all aimed at making the agent more capable while keeping permission boundaries clear.
