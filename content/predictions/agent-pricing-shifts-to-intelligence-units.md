---
prediction: "By 2027-02-01, at least one major AI platform will price off-the-shelf or rentable agents using an opaque blended unit such as credits, intelligence units, or agent capacity, combining model choice, token use, tool calls, data access, execution speed, and runtime instead of exposing tokens or wall-clock time as the primary billable unit."
made: 2026-05-15
resolves: 2027-02-01
confidence: 0.7
resolution: pending
resolved_on: null
resolution_note: null
evidence_at_time:
  - thoughts/agent-harnesses-will-move-onto-the-shelf
  - inputs/anthropic-claude-managed-agents
  - inputs/openai-workspace-agents-chatgpt
tags:
  - agents
  - pricing
  - marketplaces
---

This follows directly from the [rentable agent harnesses prediction](/predictions/rentable-agent-harnesses-become-available). Once agents become off-the-shelf work units, platforms have every reason to tuck the raw bill of materials behind a product-shaped meter. Buyers don't want to price out token buckets, tool calls, database queries, latency tiers, model surcharges, and runtime minutes before asking for work; they just want to spend a predictable amount of capacity.

An opaque blended unit doesn't have to use the word "intelligence." Credits, capacity, agent units, or another branded meter qualify as long as the public pricing page treats that unit as the main thing customers buy and spend, abstracting across multiple underlying cost drivers. A normal/fast/deep mode toggle counts if it changes the burn rate of that blended unit.

Resolve true if a major AI platform publicly prices preconfigured or rentable agents this way by the resolution date. Resolve false if agent pricing stays mostly transparent pass-through billing for tokens, wall-clock time, individual tool calls, or flat subscriptions without a metered agent-consumption unit. Resolve ambiguous if providers use blended accounting internally without exposing it clearly as the unit customers purchase.
