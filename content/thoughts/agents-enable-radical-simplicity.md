---
title: "How agent harnesses absorb complexity into plain instructions"
created: 2026-05-10T00:00:00.000Z
updated: 2026-05-10T00:00:00.000Z
tags:
  - agents
  - simplicity
  - prompts
  - skills
claims:
  - agent-harness-absorbs-complexity
  - decision-logic-as-natural-language
  - prompt-is-spec-is-implementation
  - radical-simplicity-fewer-parts-per-capability
  - agent-runtime-substitutes-for-platform
  - cost-shift-from-infra-to-writing-favorable
  - agent-systems-collapse-surface-area
inputs: []
---

For an internal prototyping setup at Wild, I asked Codex to draw a flow diagram of a system we already use every day. When the diagram came back, what caught my eye wasn't the drawing itself so much as what it revealed: the flows and decision trees inside that project are dense, full of real branching and conditional behavior. None of that complexity lives in a service mesh or an orchestration engine. It lives as prompts and skills right inside the project's agent harness.

That's what makes agentic setups unusually simple in practice. Decision logic that would normally call for a state machine, a sprawling config file, a small DSL, or a feature-flag service can sit as a few clear paragraphs of plain English next to the code it controls. The branching stays just as complex, while the operational footprint shrinks because there is no extra system to deploy, monitor, version, or explain to someone joining the project. In a setup like that, the prompt is both the specification and the implementation.

When people talk about simplicity in software they often mean doing less, which misses what is happening here. It means carrying fewer moving parts for the same capability, because the agent runtime lets a small set of well-written instructions replace what used to require a small platform. That moves the cost from maintaining infrastructure to writing clearly, which is a trade I'm very happy to make.
