---
title: "The all-domain gig economy"
created: 2026-05-31
updated: 2026-05-31
summary: "How AI labs turn professional judgment into intermittent, brokered training signal across law, medicine, coding, finance, and other specialist fields."
related_claims: []
related_thoughts:
  - agent-surfaces-are-feedback-loop-shaped
inputs:
  - cheap-expertise-expert-data-gig-economy
  - outlier-ai-expert-platform
  - dataannotation-ai-training-domains
  - mercor-expert-ai-training-projects
  - time-ai-gig-workers-fairwork
tags:
  - ai
  - labor
  - expertise
  - agents
---

A new kind of job is growing around the edges of the AI economy without a clean name yet. "Data annotation" still conjures someone drawing boxes around cars, "AI training" sounds a bit too grand (as if workers were invited into the lab), and "freelance expert work" misses the brokered machinery running the whole arrangement. The label that fits better is the all-domain gig economy: a market where almost any form of professional expertise can be called up briefly and remotely to correct, rank, challenge, or test an AI model.

This goes well beyond older crowdwork, even though that layer still exists with bleak labor conditions in many places. Today's buyers want lawyers to catch flawed legal reasoning, doctors to review clinical answers, engineers to inspect generated code, translators to catch sentences that sound fluent only to non-native ears, mathematicians to verify proofs, and accountants to flag misapplied standards. On screen, the task can look plain enough: rank two answers, write a prompt that makes the model fail, build a rubric, or review someone else's call. What the lab actually buys is trained discrimination, the ability to explain why an answer is wrong in a way a practitioner recognizes right away.

## The broker layer {#broker-layer last_verified="2026-05-31"}

Most of this work flows through brokers rather than direct contracts between labs and professionals. A worker creates an account, passes screening tests to enter a pool, waits to be matched, and picks up bursts of tasks when a customer suddenly needs their slice of expertise. [Outlier](https://outlier.ai/), run by Scale AI, connects specialists with AI companies to provide feedback on language models. [DataAnnotation](https://dataannotation.tech/) advertises domains spanning coding, writing, law, medicine, finance, accounting, chemistry, biology, physics, mathematics, and bilingual work. [Mercor](https://www.mercor.com/experts/) invites professionals to review model outputs, write examples that model expert reasoning, and score quality against rubrics. On the enterprise side, [Scale AI](https://scale.com/generative-ai-data-foundry), [Invisible Technologies](https://invisibletech.ai/ai-training), [Turing](https://www.turing.com/services/llm-frontier-knowledge-processing), [Toloka](https://toloka.ai/ru), [Surge AI](https://www.surgehq.ai/rlhf), and [Appen](https://www.appen.com/generative-ai) sell similar packages of evaluation, red-teaming, preference ranking, rubric writing, and benchmark design.

From a worker's seat, the schedule feels less like employment and more like waiting on a casting call. A project opens when a lab needs chemistry reasoning this week or finance benchmarks before a release, then disappears without warning. Demand comes in bursts, allocation is opaque, and the worker often sees only an empty dashboard while credentials matter heavily one month and not at all the next. The "gig economy" label earns its keep here: platforms offer remote flexibility and task pay while carrying over familiar asymmetries, including unpaid screening tests, unclear quality scores, weak recourse, and sudden deactivation. TIME's reporting on Oxford Fairwork research found that AI cloudwork platforms still fell far short of basic fair-work standards, with unpaid time spent chasing tasks and completing qualifications eating into real wages. Higher advertised hourly rates for specialists don't fix that surrounding structure by themselves.

## Why this had to become all-domain {#why-all-domain last_verified="2026-05-31"}

The market keeps expanding because general models are now broad enough to fail in almost every field. Back when models stumbled over basic homework, generalist feedback caught most issues. Now the mistakes are subtle and domain-specific: a confident legal memo resting on the wrong jurisdiction, a math solution slipping in one false step, idiomatic-looking code breaking a local architecture rule, or a calm medical summary missing a clinical risk. As surface fluency climbs, spotting deep errors gets harder and more valuable.

Labs want systems that perform inside real workflows across coding, research, medicine, law, finance, logistics, design, and operations, each with its own unwritten norms and failure modes. That also blurs the line between evaluation and training. A worker's rubric, benchmark problem, correction, or red-team note may start as a test for one model and end up recycled into the data that trains the next one. Robert Wolfe and Aayushi Dangol's 2026 paper ["Cheap Expertise"](https://arxiv.org/abs/2605.03295) names this pattern plainly as an expert data gig economy: platforms treat professional judgment as an extractable resource, buying the residue of years of training in how a specialist notices, doubts, ranks, and explains.

## The strange middle job {#strange-middle-job last_verified="2026-05-31"}

These roles sit in an awkward middle ground. They aren't regular employment, aren't quite consulting (since the client rarely wants advice on its own business), and aren't teaching (since the student is a model that absorbs the lesson without credit). They also don't fit ordinary QA or simple piecework, because the product being sold is often a small slice of judgment that took years to build.

For plenty of workers, the flexibility is still worth having. A retired lawyer can review answers from home, an engineer between roles can evaluate code, a bilingual specialist can earn extra income, and an expert in a smaller market can reach global demand without relocating. Some advertised rates for credentialed domains are high enough to matter even in wealthy economies, so dismissing the entire category as mere exploitation misses part of the picture. At the same time, the arrangement stays precarious by design: platforms want on-demand availability without employment obligations, labs want expertise without hiring, and workers contribute output that may improve systems competing with the fields that trained them. Rather than replacing jobs overnight, the first step is decomposition—breaking work into evaluable fragments, buying those fragments from people who still know how the job works, and feeding them back into model training.

## Expertise as a callable resource {#callable-resource last_verified="2026-05-31"}

As this grows, expertise becomes more portable and less tied to institutions. Hospitals, law firms, universities, banks, newsrooms, and software companies used to house expertise inside employment, apprenticeship, peer review, and professional norms. Brokered task markets pull pieces of that knowledge out so they can be called per task. There is an upside to that liquidity, because institutions aren't always good stewards of talent and often trap capable people behind bad management, geography, early retirement, or credential rituals.

There is also a downside that is hard to miss. Institutions don't merely store expertise; they produce it through feedback loops, accountability, peer challenge, standards of care, and real consequences. Asking a doctor to rate a model reply without the clinical setting that makes doctors careful, or paying an engineer to fix a generated patch detached from maintaining it a year later, extracts the judgment signal while leaving the accountability behind. That leaves an uneasy balance: task markets widen access to paid expert work while teaching companies to treat professional judgment as a consumable ingredient.

## What happens next {#what-happens-next last_verified="2026-05-31"}

As frontier systems take on higher-stakes work in contracts, debugging, experiments, finance, and software operations, demand for expert feedback will keep climbing. Synthetic data and automated graders will soak up more of the routine volume, pushing human contributors toward harder cases, environment design, rubric writing, and edge-case audits. The unit of labor is already moving from labeling an item to encoding what competent work inside a domain requires.

Most white-collar roles contain enough evaluable pieces (even without capturing relationships, politics, trust, taste, liability, or physical context) that AI labs will keep buying expert fragments wherever models need improvement. Whether this market becomes a trapdoor under skilled labor or a workable bridge between human judgment and machine capability depends on choices that are still open: paying for qualification time, explaining allocation and scoring, giving experts some say over reusable training artifacts, and treating specialist feedback as skilled labor rather than disposable input. For now, the market looks like a side hustle on the surface while acting as infrastructure underneath, where a statistician writes a trick question, a nurse catches a risky answer, a programmer explains a broken patch, and a translator prevents false fluency from shipping. The future of work isn't only being automated; it is being sampled.
