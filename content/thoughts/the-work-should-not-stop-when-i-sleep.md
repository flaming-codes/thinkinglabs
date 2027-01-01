---
title: "Getting used to work that keeps moving after I go to sleep"
created: 2026-05-17
updated: 2026-05-17
tags:
  - agents
  - autonomy
  - harnesses
claims: []
inputs: []
---

It's starting to feel strange when work stops just because I went to sleep. There is an old cliché about wealth saying you aren't rich until your money earns while you sleep, and while I dislike most of the atmosphere around that line (the status anxiety, the self-help tone, the faint smell of someone selling a course), there is still a useful observation buried in it. Certain systems feel different once they can keep doing useful work after your attention leaves the room.

Agents are starting to cross that line. As long as every meaningful step requires me to sit there, approve the next command, paste missing context, watch the tests run, and pick the next branch, an agent still behaves mostly like an interface. It might be fast and impressive, yet it remains tied to my presence. Something changes once it can take a bounded job, carry context forward, make reversible progress, verify its own work, and leave evidence I can inspect.

Sleep is an unusually honest test because it removes the illusion of continuous supervision. While I'm awake, even a fragile agent can look autonomous because I'm patching over the cracks without noticing: spotting when it drifts, supplying context it missed, restarting stuck processes, and interpreting ambiguous errors. Overnight runs expose whether the harness covers the job with the right repo access, credentials, permissions, tests, and stopping rules, or whether the setup only worked while a human was nearby to catch every dropped thread.

None of this is about working while asleep; it is almost the opposite, since the goal is to separate steady progress from constant vigilance. A good agentic setup should let me define what acceptable work looks like, step away, and return in the morning to something concrete I can review: a branch, a failing test with a grounded diagnosis, a queue of proposals, or a narrowed question with the relevant context already gathered. Morning shouldn't feel like magic; it should just bring receipts.

Working closely alongside an attended agent is still a core part of how I build, and sitting with one to steer and correct it in real time isn't going away. We already expect reliable background work from CI, cron jobs, monitors, and deployment pipelines, so it feels natural for agents to join that same group, only with more judgment and a much steeper need for a dependable harness. I don't think this is a settled definition yet, just a taste forming in real time: once an agent can plausibly keep working overnight, it becomes hard not to expect that from the category.
