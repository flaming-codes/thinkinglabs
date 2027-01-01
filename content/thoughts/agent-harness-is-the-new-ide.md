---
title: "The agent harness is becoming the primary environment for software work"
created: 2026-05-10
updated: 2026-05-10
tags:
  - agents
  - tools
  - development
claims: []
inputs: []
observations:
  - observations/agent-work-is-becoming-supervisory
---

Calling the agent harness the new IDE sounds a bit grand until I look at how I spend my day. VS Code used to be the room where all software work happened, with the file tree, terminal, search, type errors, tests, and diffs all in one place. Those tools are still there, of course, just pushed behind the agent. Most of my day now runs inside the desktop apps for Codex and Claude Code, and the editor has turned into a fallback I open when I want to look closely at a specific line myself.

Agents being able to write code already feels routine, so that isn't what changed my habits. What moved things is that the harness now keeps track of the whole task: the repository, local instructions, shell, browser, review loop, and the memory of what has already been tried. It goes from intent to a patch to a passing check without making me keep every intermediate state in my head. Traditional IDEs were built to make direct file editing feel smooth, whereas harnesses are built around delegation, inspection, and course-correction.

My engineering standards haven't changed much. I still care about readable code, tight feedback loops, tests that catch real regressions, clear source-of-truth boundaries, and reversible changes. I just express them at a different layer now, spending far less time typing inside an editor and far more time setting constraints and reviewing work inside an agent runtime. It feels oddly intimate: VS Code was where I lived with the code, and Codex and Claude Code are where I live with the work.
