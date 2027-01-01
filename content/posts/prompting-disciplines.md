---
title: "Prompting is splitting into distinct disciplines"
created: 2026-07-01
updated: 2026-07-01
summary: "Quick chat, stateful research, long-horizon systems work, and fast visual exploration already require different human-agent feedback loops, interfaces, and standards of proof."
related_claims:
  - prompt-is-spec-is-implementation
related_thoughts:
  - agent-surfaces-are-feedback-loop-shaped
  - design-will-be-seed-driven
  - the-work-should-not-stop-when-i-sleep
  - agent-harness-is-the-new-ide
inputs:
  - openai-deep-research
  - anthropic-context-engineering-agents
  - figma-make-ai-design-controls
  - figma-first-draft-style-controls
  - mixed-initiative-generative-ai-interfaces
  - interaction-augmented-instruction
  - adobe-firefly-agentic-creative-control
tags:
  - ai
  - agents
  - prompting
  - interfaces
  - design
---

Prompting is starting to feel too small a word for the work it covers. It still brings to mind a narrow scene: someone writes a better instruction into a text box, waits for a better reply, and repeats until the output looks decent. That scene still happens and works well for everyday tasks, yet it falls short once an agent can search, inspect files, call tools, edit code, run tests, generate variants, open browsers, spawn subagents, pause for approval, and return with a record of what changed.

In those settings, a prompt works less as a standalone instruction and more as the opening move in a working arrangement. What matters is the kind of loop the human and the agent enter together. I've started calling these repeatable patterns prompting disciplines: distinct ways of working with an agent based on the outcome, the domain's standard of proof, the speed of the feedback loop, and the interface used to express intent. The same person might work like a casual chat user in one moment, a researcher in the next, a systems designer after that, and an art director later. Picking the wrong loop breaks the work in predictable ways: visual work run like a systems pipeline turns slow and stiff, long-horizon systems work treated like a moodboard drifts into plausible mistakes, and research treated like chat produces confident answers without enough proof.

## The chat discipline {#chat-discipline last_verified="2026-07-01"}

The chat discipline is the most familiar one, covering stateless or lightly stateful apps where you open ChatGPT, ask about whatever is in front of you, get a useful reply, and move on. "Quick" doesn't mean the thread has to be short, since a chat can wander through plenty of context; it means the scope stays contained. You aren't asking the agent to operate a harness, maintain a project, run a validation suite, or own a multi-step workflow. You want an answer, a quick translation, a comparison, a draft, a suggestion, or a second pair of eyes.

That explains why chat fits phones so well. Mobile devices already handle passing context: a sign, a menu, a screenshot, a half-remembered question, a message that needs a gentler tone, or a photo that needs interpreting. Good chat interactions stay ephemeral and clear the small errand occupying your attention right now. The discipline still has its own failure mode, though: scope creep, where a casual conversation turns into a makeshift research project or workstream inside an interface that wasn't built to manage state. Keeping chat close to everyday questions is what makes it reliable.

## The research discipline {#research-discipline last_verified="2026-07-01"}

Research looks close to chat from a distance, yet it carries state and begins with not knowing the answer. You may have a question, a suspicion, or a decision to support without knowing where the evidence leads. In that way it resembles visual exploration more than systems work, because the result has to be discovered rather than executed against a finished specification.

The loop runs through searching, inspecting, checking, and reframing. An agent gathers candidate sources, extracts claims, spots conflicts, and sketches a provisional map. The human reads enough primary material to challenge that map, asks for missing perspectives, discards weak sources, and redirects the question. Rather than handing off a prompt and waiting for a finished verdict, research depends on keeping a tight cycle between gathering evidence and questioning it.

A good research thread keeps track of what has already been checked, which sources passed scrutiny, which definitions apply, and which questions remain open, while keeping orchestration with the human. [Deep research-style products](https://openai.com/index/introducing-deep-research/) point toward this discipline by spending longer searching, yet the real value lies in making the work inspectable: showing what was found, where it came from, what contradicts it, and what still needs manual checking. Its main failure mode is premature synthesis, where a messy set of facts gets smoothed into a polished answer too early, trading understanding for fluency. Research works for market scans, technical comparisons, literature reviews, and policy questions where the path matters because the answer can't verify itself.

## The systems discipline {#systems-discipline last_verified="2026-07-01"}

Systems work is the easiest mode for me to trust over long stretches, and also the least glamorous because most of the effort happens up front rather than inside chat. Before an agent starts editing, someone has to inspect the current state, inventory the inputs, name the entities, define the fields, write acceptance criteria, and set up validation checks. Progress gets much easier once you stop keeping the whole system in your head and turn the domain into files and rules the agent can verify.

That preparation is what lets systems-oriented agents run for hours inside a solid harness. Instead of improvising a pleasing reply, the agent operates inside bounded constraints: read these sources, normalize these records, refactor these modules, check against this schema, produce a diff, run the tests, flag anomalies, and ask for help at defined thresholds. [Anthropic's context-engineering framing](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents) fits naturally here, since long-horizon work turns prompting into custody over instructions, tools, external data, message history, and pruning what stays visible.

Verification carries the whole weight in this mode. A long-running agent shouldn't return with a confident story about what it thinks happened; it should return changed files, test output, failing cases, assumptions it refused to make, and the exact points needing human judgment. Periodic review subagents fit well here too, checking diffs against requirements or watching for regressions while the main agent keeps working. Software, data pipelines, migrations, schemas, test suites, generated artifacts, and the harness itself all belong in this discipline, where visible output counts only when every step has a concrete check behind it.

## The visual discipline {#visual-discipline last_verified="2026-07-01"}

Visual work asks for the opposite rhythm. Where systems work is slow, deliberate, and verification-heavy, visual work is fast, tactile, and driven by taste. The usual cycle of prompt, wait, inspect, and prompt again feels too clumsy here because it forces spatial, comparative, and pre-verbal intent into paragraphs. Half the time I don't know what I want until I'm looking at a version that is almost right.

In this mode, the interface matters as much as the model. A capable visual tool shouldn't rely on text alone; it should let me generate several variants side by side, pin a promising direction, drag spacing controls, lock typography, brush over a section that feels off, fork a branch, and keep design-system tokens visible as constraints. Current tools already lean in that direction. [Figma Make](https://www.figma.com/make/) pairs prompt-to-prototype flows with canvas edits, annotations, version history, and point-and-edit controls, while Figma's [First Draft controls](https://help.figma.com/hc/en-us/articles/23955143044247-Use-First-Draft-with-Figma-AI) let users adjust color, border radius, spacing, and typography directly after generation. [Adobe Firefly's creative agent](https://news.adobe.com/news/2026/04/adobe-new-creative-agent) combines conversation with reference material and direct controls in the same spirit.

Visual work needs a tight loop because taste carries high bandwidth and serializes badly into text. A designer can reject a layout in half a second for reasons that would take three weak paragraphs to describe, whereas a slider, selection, or side-by-side thumbnail expresses that intent right away. Research on [interaction-augmented instruction](https://arxiv.org/html/2510.26069v2) makes the same point formally: text works for rough direction, while fine-grained referential intent often needs GUI interaction. The main failure mode isn't ugliness so much as premature convergence, where the human adapts to the first plausible output and stops exploring. Here the human acts like an art director or editor, keeping alternatives alive while the agent makes exploration cheap.

## Four loops instead of one skill {#four-loops last_verified="2026-07-01"}

Put side by side, these four disciplines explain why talking about "good prompting" in the abstract feels outdated. In chat, you keep the task small and immediate, measuring progress by whether the moment in front of you gets clearer. In research, you keep the inquiry honest through cycles of searching, checking, and reframing so the evidence doesn't collapse into a neat answer too early. In systems work, you earn distance by front-loading specs, schemas, and validation checks so an agent can move reliably across durable state. In visual work, you earn quality by staying close, shortening the gap between seeing, adjusting, and regenerating so taste can steer before committing to one artifact.

Prompting disciplines are less about clever wording than about arranging the conditions where a model's output becomes reliable. Sometimes that looks like a two-minute chat you forget immediately, sometimes a careful research thread pulling back to sources, sometimes a spec-driven run that executes for hours, and sometimes a canvas updating every few seconds. One word still covers all four, even though the craft behind each one keeps pulling apart.
