---
prediction: "By 2027-06-30, a recognizable agent resource layer will exist in which user-facing orchestrator agents act as human-to-agent-to-agents interfaces and delegate work to specialized remote worker agents or harnesses through A2A, an A2A-compatible protocol, or a directly comparable agent-to-agent contract."
made: 2026-05-15
resolves: 2027-06-30
confidence: 0.6
resolution: pending
resolved_on: null
resolution_note: null
evidence_at_time:
  - thoughts/agent-harnesses-will-move-onto-the-shelf
  - inputs/a2a-agent2agent-protocol
  - inputs/haai-human-to-agent-to-agents-interface-working-term
  - inputs/anthropic-claude-managed-agents
  - inputs/openai-workspace-agents-chatgpt
tags:
  - agents
  - protocols
  - orchestration
  - harnesses
---

Agent systems are likely to grow a resource layer between a user's primary agent and a wider pool of specialists, turning a simple chain into a graph from human to orchestrator to worker agents. At the edge sit orchestrators such as OpenClaw, local Claude, managed ChatGPT workspace agents, Gemini, or Copilot in enterprise tools, trusted to carry a person's intent and act as the HAAI (human-to-agent-to-agents interface). They take on that role because they maintain the direct relationship with the user while routing tasks to other agents.

Behind that edge sits the worker layer: specialist agents and harnesses reliable enough to be selected, called, monitored, and swapped. That builds on the rentable harness prediction while focusing more on topology, where the harness acts as a rentable capability and the orchestrator handles routing and accountability. A2A already lays groundwork for this by letting agents discover capabilities, talk as opaque systems, exchange task state, and delegate work without flattening every worker into a tool call.

Resolve true if, by the resolution date, at least two major AI or cloud ecosystems document or ship a layer where a user-facing orchestrator can discover, pick, or delegate tasks to specialized remote agents through A2A, an A2A-compatible protocol, or a comparable open contract. A qualifying worker needs to be more than a function call or MCP tool: it should expose an identity or capability card, accept stateful task delegation, return progress or artifacts, and run without the orchestrator knowing its internal toolchain.

Resolve false if the market stays mostly chat assistants calling tools, bespoke internal multi-agent setups, or hand-wired templates with no recognizable delegation layer. Resolve ambiguous if it appears only in closed pilots, in a single ecosystem, or with partial architecture under different names.
