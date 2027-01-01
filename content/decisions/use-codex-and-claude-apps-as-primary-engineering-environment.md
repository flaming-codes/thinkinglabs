---
decision: "Use Codex and Claude macOS apps as my primary engineering environment"
date: 2026-05-14
status: standing
context: "My day-to-day software work moved from an editor-centered workflow into agent desktop apps that keep track of the repo, shell, browser, instructions, and review loop."
options_considered:
  - "Keep VS Code as the primary engineering environment and use agent apps as assistants."
  - "Use Codex and Claude as the primary engineering environment, with VS Code reserved for direct file-oriented tasks."
  - "Split primary work evenly between VS Code, Codex, and Claude."
chosen: "Default to agent workbenches for engineering work, with Codex first when browser-backed inspection matters and VS Code reserved for precise file edits."
why: "Most engineering work now benefits more from an agentic workbench that coordinates repository context, terminal commands, browser inspection, edits, and validation than from direct editing inside a traditional IDE."
what_would_change_my_mind: "I would reconsider if agent desktop apps became less reliable for repository work, if their browser and shell loops stopped feeling integrated, or if VS Code regained a clear advantage for most engineering tasks."
reverses: []
related_claims:
  - "claims/agent-harness-absorbs-complexity"
related_projects:
  - "projects/agent-harness"
tags:
  - agents
  - tools
  - development
---

Codex and Claude's macOS apps are now my primary engineering environment. VS Code is still part of my setup, mostly for direct file tasks like quick manual inspection, targeted edits, or moments when I specifically want an editor view.

For most engineering work I start inside Codex or Claude. Codex is my default whenever browser-backed inspection matters, because its integrated browser keeps implementation, local verification, and UI checks in one workspace rather than splitting them across tools I have to juggle by hand. Claude stays in rotation as a second agentic engineering environment whenever I want a different model's judgment or working style. This comes down to workflow shape rather than brand preference: I want to work inside the full loop from intent and context gathering to patch, tests, browser checks, fixes, and handoff, rather than sitting inside a file tree with a terminal bolted on.
