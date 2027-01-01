---
title: CRAN/E
status: shipped
started: 2022-08-27
current_question: "How far can CRAN/E move from a faster CRAN search interface toward an intelligence layer for R packages, authors, trends, and agents?"
help_welcome: "R users can help most by pointing out missing discovery workflows: package comparison, author lookup, search relevance, trend interpretation, and MCP queries that should exist."
links:
  repo: https://github.com/flaming-codes/crane-app
related_thoughts: []
related_claims: []
tags: [r, search, pwa, react-router, supabase, mcp, analytics]
---

CRAN/E ("The Comprehensive R Archive Network, Enhanced") is a search and discovery interface for R packages and authors hosted on CRAN. It doesn't host packages itself; it sits over the archive so finding the right package doesn't mean fighting the old CRAN website.

The public progressive web app lives at [cran-e.com](https://cran-e.com) and runs on TypeScript, React 19, React Router 7, Vite, Tailwind CSS, Supabase, Arcjet, OpenTelemetry, Vitest, Playwright, Storybook, the Vercel AI SDK, Google Gemini, and embedding-backed search. A nearby Raycast extension brings package lookup closer to where developers already work. While search stays central, package pages now pull together dependencies, relations, maintainers, authors, downloads, binaries, documentation, insights, and structured metadata, alongside statistics pages tracking trends and R releases with Gemini-assisted summaries.

CRAN/E also runs a read-only MCP server at `/api/mcp` because package discovery isn't strictly a browser task anymore. Agents can query the same structured data a human browses, finding packages, inspecting authors, or pulling related packages through stable `cran://` resources. The app is shipped and maintained with ongoing releases and security updates, leaving the next question less about better CRAN search and more about what an agent-readable package index opens up for working R programmers.
