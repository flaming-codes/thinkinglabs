---
prediction: "By 2027-10-01, at least 50% of professional software developers in a credible public developer survey will report that an agent desktop app, agent workbench, or open source equivalent is their primary coding environment rather than a traditional IDE."
made: 2026-05-10
resolves: 2027-10-01
confidence: 0.65
resolution: pending
resolved_on: null
resolution_note: null
evidence_at_time:
  - thoughts/agent-harness-is-the-new-ide
tags:
  - agents
  - tools
  - development
---

The bet here is that Codex, Claude Code, and their open source equivalents become the place where software work gets coordinated, rather than plugins invoked from inside an editor. For a large share of developers, day-to-day work will move from VS Code, JetBrains, Neovim, and similar IDEs into agent desktop apps or workbenches that manage the repository, shell, browser, tests, instructions, review loop, and task memory together.

For resolution, "primary coding environment" means the tool where a developer spends the largest share of hands-on coding time, even if they still open a traditional editor for occasional manual edits. A "credible public developer survey" covers sources such as Stack Overflow, JetBrains, GitHub, State of JS, State of AI Engineering, or another widely cited survey with a transparent sample and methodology. If no credible survey asks this directly before the resolution date, resolve as ambiguous rather than false.

Resolve true if desktop agent apps, terminal agent workbenches, local agent IDE replacements, or open source equivalents meet the threshold. Resolve false if agent tools stay widely used yet mostly embedded inside traditional IDEs or terminals rather than replacing them as the main workspace for at least half of surveyed professional developers.
