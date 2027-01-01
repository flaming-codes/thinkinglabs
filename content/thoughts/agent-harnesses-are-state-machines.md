---
title: "Agent harnesses behave like state machines in plain language"
created: 2026-05-21
updated: 2026-05-21
tags:
  - agents
  - harnesses
  - state-machines
  - workflows
claims: []
inputs: []
observations:
  - observations/frontier-models-follow-complex-instructions
---

A well-configured agent harness behaves a lot like a state machine, even when nobody writes down a formal graph. The states and rules live in prompts, skills, lifecycle hooks, quality gates, and tool permissions, yet the mechanics match closely: the agent starts in one state, checks the environment, picks a legal transition, takes an action, validates the outcome, and then moves forward, retries, escalates, or stops.

That became obvious while I was setting up a harness for an internal prototypes repository at Wild, where the agent handles the full setup around each prototype rather than writing code inside an already prepared directory. It checks whether the environment exists, verifies that the user has GitHub installed and authenticated, creates and configures the app, runs setup, commits the work, pushes a branch, and leaves behind something the team can inspect or extend. On the surface it feels like convenience, until you ask Codex to draw the state flow and see a long diagram full of preflight checks, branches, retries, missing-prerequisite paths, validation gates, and handoff points. What felt like an agent taking care of setup is a fairly detailed operating procedure running in the background.

None of that procedure had to live inside a brittle orchestration service. The repository carried its own working protocol in the harness: what to assume, what to verify, which tools are allowed, when to stop, and what counts as done. That difference separates a weak harness from a strong one. A weak harness hands the model a vague goal and hopes raw capability fills in the blanks, whereas a strong harness lays out the path as recoverable states so the model supplies judgment, code, and local adaptation without wandering through an empty field.

Models like GPT-5.5 and Claude Opus 4.7 now follow detailed instructions well enough that these plain-language state machines can get surprisingly deep. Skills keep the top-level harness readable by pushing domain-specific steps into nested instruction sets, which means an agent's operational behavior can be versioned, reviewed, and improved like infrastructure. For a team, the payoff shows up right away: people can spin up prototypes without memorizing local setup rituals, because the ceremony is written down once in the harness and handed to the agent.
