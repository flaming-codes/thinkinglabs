---
title: Agent Harness
status: alive
started: 2026-02-06
current_question: "Can one editable source of truth for agent configuration make Codex, Claude Code, GitHub Copilot, and Cursor feel like provider targets rather than separate project setup chores?"
help_welcome: "Useful pressure here is operational: migration edge cases, provider parity gaps, registry workflows that feel too magical, and places where generated files make ownership less clear instead of more clear."
links:
  repo: https://github.com/madebywild/agent-harness
related_thoughts: [agent-harness-is-the-new-ide]
related_claims: []
tags: [agents, open-source, wild, typescript, cli, mcp, codex, claude, copilot, cursor]
---

Agent Harness is an open-source Made by Wild monorepo for managing AI agent configuration from one canonical `.harness/` directory. Prompts, skills, MCP server configs, subagents, commands, settings, lifecycle hooks, presets, and registries live as source-controlled files, and the CLI renders the native outputs expected by Codex, Claude Code, GitHub Copilot, and Cursor.

The core package, `@madebywild/agent-harness-framework`, combines a TypeScript library with the `harness` CLI. It handles workspace init, provider enablement, planning, validation, apply, watch mode, schema migration, registry pulls, third-party skill imports, and migration from existing files such as `AGENTS.md`, `CLAUDE.md`, `.mcp.json`, and Copilot instructions. Following a shadcn-like approach, shared assets copy into the project as editable source instead of hiding inside opaque package imports.

The supporting packages keep boundaries clear. `@madebywild/agent-harness-manifest` defines the Zod schemas and TypeScript types for manifests, lock files, overrides, registries, and generated indexes. `@madebywild/agent-harness-tui` supplies the Ink and React terminal UI for interactive runs, backing both direct commands and guided setup from the same engine.

Everything revolves around the source-of-truth contract: canonical files stay in `.harness/src/**`, while generated outputs land where each provider expects them (`AGENTS.md`, `CLAUDE.md`, `.github/copilot-instructions.md`, skill folders, MCP configs, subagents, hooks, and Codex TOML state). Planning catches drift, collisions, unmanaged outputs, stale generated files, and schema mismatches before apply writes anything. That turns agent setup into inspectable, portable, repo-owned infrastructure instead of folklore passed between developers.
