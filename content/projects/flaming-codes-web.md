---
title: flaming.codes
status: alive
started: 2022-07-10
current_question: "How should a long-running personal publishing site keep evolving without losing the speed, searchability, and low-friction archive that made it useful?"
help_welcome: "The useful feedback is editorial and architectural: migration sharp edges, content model mistakes, search quality, and whether the site still feels fast and legible."
links:
  repo: https://github.com/flaming-codes/flaming-codes-web
related_thoughts: []
related_claims: []
tags: [web, writing, react-router, publishing, frontend, ai, internationalization]
---

flaming.codes is my long-running technical publishing site for articles, tutorials, experiments, project notes, and a public profile. It doubles as a web-platform testbed, so the stack keeps evolving alongside frontend tooling.

The tracked app runs on React Router 7, React 19, TypeScript, Tailwind CSS, Vite, Motion, Fuse.js, Satori/Resvg, and a Markdown pipeline built on Unified, Remark, and Rehype. Content comes from static files organized by locale, pairing Markdown posts with JSON previews, suggestions, categories, and addenda. The local English index has 125 posts across 21 categories, while the CMS spans 17 locale directories. Years of active use added fuzzy search, RSS, sitemaps, generated Open Graph images, locale routing, RTL support, privacy-friendly analytics, and an animated depth-aware flocking visual on the homepage. Where AI tools helped with writing or images, posts note it so there is a clear record.

A newer migration to Next.js 16 and PayloadCMS sits beside the current app, keeping the project moving without stopping publication. flaming.codes works as both a durable archive and an active workbench, preserving a fast publishing loop while giving the content model more room to grow.
