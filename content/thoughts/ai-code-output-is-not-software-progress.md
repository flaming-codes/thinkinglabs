---
title: "The harness is what keeps agent-written code consistent over time"
created: 2026-05-23
updated: 2026-05-23
tags:
  - agents
  - harness
  - software
  - management
  - startups
claims: []
inputs: []
observations: []
---

Getting an agent to produce code is already becoming cheap. The harder problem in agentic software engineering is getting it to make changes that still belong to the same codebase after the fifth, tenth, or fiftieth patch.

A naive workflow makes that failure almost predictable: write a prompt, let the agent generate a large diff, run one pass of review, skim the tests, and merge because the result looks plausible. That feels productive because the visible output is large, yet it often leaves behind code that looks neat in isolation and fits badly into the system. Software isn't a factory line where every extra unit equals progress; a codebase is a live set of constraints where every new file, abstraction, dependency, helper, and integration starts costing maintenance immediately. Without a process that preserves the mental model of the system, agentic coding adds complexity faster than a team can track it.

This is where the agent harness becomes the deciding factor. A harness is more than a prompt wrapper; it is the operating environment that raises the baseline quality of the work through standing instructions, local skills, repository documentation, quality gates, review habits, and the shell or browser tools the agent works with. A good harness gives an agent a clear way to behave inside a project by showing where truth lives, which patterns are local rather than generic, which files are generated, which commands matter, and which kinds of cleverness to skip. Without that grounding, an agent works mostly from its prompt and its generic sense of software, which works for isolated tasks and falls apart over sustained engineering.

Startups and small teams feel that exposure fast in both directions. With a sloppy agent workflow, drift, over-complexity, and hidden regressions show up right away because the team is small, the codebase moves quickly, and there is little buffer between bad engineering habits and customer pain. That same pressure can push small teams toward better discipline: learning when to ask for exploration, when to make a tiny patch, when to split work across agents, when to stop and re-plan, when to delete code, and when to reject a plausible patch that doesn't fit the repo.

Large enterprises usually run on a slower feedback loop. Their engineers aren't worse, it's just that inefficient agent workflows can coast for longer inside a successful company. Teams can treat generated volume as progress, reward visible throughput, and normalize agent-added complexity while existing products, distribution, and customers keep paying the bills. By the time that cost shows up across architecture, review culture, dependencies, and staffing plans, it is much harder to unwind.

The danger is less that AI writes bad code and more that an organization adopts a thin process around agents and then celebrates the volume it produces. More pull requests, more generated files, more closed tickets, and more prototypes can look like acceleration from a managerial distance while steadily weakening the codebase. Good agentic engineering asks a different question: rather than counting how much the agent produced, it asks what maintenance burden the system avoided, removed, or made clearer.

In my experience, the harness is what makes that standard practical. A clear prompt matters, yet a prompt alone isn't a process. Local skills encode repeatable procedures, repo documentation supplies the context a senior engineer would otherwise carry in memory, and quality gates turn correctness and taste into steady pressure rather than occasional hope. Companies that do well with agents probably won't be the ones generating the most code; they'll be the ones building the clearest environment around generation, with enough constraint, documentation, tests, and review discipline to keep rejecting plausible nonsense. Startups get pushed there by survival, while enterprises have to pick that discipline on purpose before their slower feedback loops force it.
