---
title: The site is the instrument
created: 2026-05-09
updated: 2026-05-10
summary: "How thinkinglabs became a markdown-canonical public working surface for writing, calibration, agents, and accountable change."
related_claims: []
related_thoughts: []
tags: [systems, agents, writing, thinkinglabs]
---

Most personal sites start with questions about presentation: what the homepage should say, which projects belong up front, and how to arrange the archive so a visitor gets the picture in a few polite clicks. thinkinglabs started somewhere else, asking where truth should live before worrying about how any page would look.

That sounds overly serious for a small website, yet it dictated every other choice. If the web page itself is the source of truth, everything important hides inside a renderer, a CMS, or a hosted database. If a database is the source of truth, history becomes hard to inspect, review, and diff. If a private notes app is the source of truth, the public site turns into a performance after the fact. The answer here is plain on purpose: the source is a git repository of markdown files. The website, JSON feeds, SQLite index, MCP server, Open Graph images, and `llms.txt` are all projections built from that source. They can be broken, deleted, and rebuilt whenever needed, while the markdown remains the durable record.

That single rule makes thinkinglabs feel less like a standard blog, portfolio, or knowledge base and more like a public workbench where claims stay specific, predictions get scored, decisions can be reversed, questions stay open, and agents read the same structured source a person sees.

## A site for being wrong carefully {#wrong-carefully last_verified="2026-05-09"}

Throughout the build I kept coming back to the idea of being wrong in public, not as a display of humility or personal branding, just as a practical engineering requirement. A private belief can drift for years without meeting reality, whereas a public prediction eventually hits a due date, a claim can be contradicted, and a decision can be superseded by a better one. Once a site has room for those reversals, the aim stops being to look consistently finished and becomes leaving enough structure behind that later inspection works cleanly.

That is why the repository separates content into distinct kinds instead of one stream of posts. A thought can stay rough, while a claim has to be testable. A prediction needs a due date and confidence score. A decision records context, status, and reversal conditions. A question needs enough shape for a reader (or an agent) to judge whether an answer is useful, and an input tracks the outside source that changed my mind. Each kind fails in its own way: thoughts fail when they become expensive to write, claims fail when they are too vague to test, predictions fail when they skip a due date, and decisions fail when nobody can reconstruct why they made sense at the time. Separating them makes returning to an old belief cheaper than forgetting it.

## Markdown as the durable object {#markdown-durable-object last_verified="2026-05-09"}

The architecture notes are blunt about storage: `content/<kind>/*.md` is canonical, and everything else is derived. That choice isn't nostalgia for plain text; it is a bet on auditability. Markdown in git stays searchable with `rg`, editable in any text editor, reviewable in pull requests, bisect-able through history, and readable without running any application. The format knows nothing about the site, which is why it can outlive the site.

Each file carries YAML frontmatter validated by a per-kind Zod schema, while the body remains normal prose. That keeps structure where it pays off (confidence scores, dates, links, status) without making casual authoring brittle. The derived SQLite index (`dist/index.sqlite`) exists so local tools and agents get fast full-text search, tag lookups, and typed graph queries, yet it remains disposable by design: a bug in the indexer can break a view, never corrupt the source. Machines build helpful surfaces, and the source stays safely underneath.

## Agents should read better than they write {#agents-read-better last_verified="2026-05-09"}

The audience for a website has widened beyond people in browsers to include language models, scripts, crawlers, and assistants looking for specific facts. HTML works fine for humans and badly as a contract for agents. An agent shouldn't have to guess that a large heading is a claim title, a muted label is a confidence score, or a gallery card maps to a content kind.

That is why thinkinglabs ships machine-readable doors right alongside the HTML pages: `llms.txt` lists public surfaces, `/api/<kind>.json` exposes typed collections, and the personal MCP server provides stable resources such as `thinkinglabs://claims`, `thinkinglabs://predictions/calibration`, and `thinkinglabs://posts/{slug}`. The protocol matters less than the dependency direction. Machine surfaces aren't a second product bolted onto the side; they are sibling projections from the same markdown source, so pages and agent views stay aligned automatically. Humans get typography and whitespace, agents get typed objects and JSON, and both read the same work.

## The write gate {#write-gate last_verified="2026-05-09"}

For a repo full of agents, it deliberately refuses to let agents mutate the public record on their own. Five background agents scan the corpus for dormant projects, decisions due for review, resolvable predictions, stale post sections, and triaged question submissions. Their job stops at proposing: they write deterministic entries into `.proposal-queue.json` and never edit `content/` directly.

In a knowledge system, making corruption cheaper isn't progress. The useful pattern is letting agents catch more drift than I would notice alone while keeping human confirmation cheap enough that it actually happens. Proposals appear in an interactive queue where I can accept, edit, reject, defer, or merge them, with rejections remembered so the same suggestion doesn't nag forever and accepted AI edits recorded as provenance. The build pipeline enforces the same discipline: saving a file isn't finished until schemas pass, the site builds, feeds regenerate, structured data validates, the index rebuilds, and tests stay green.

## The shape arrived in layers {#shape-arrived-in-layers last_verified="2026-05-09"}

The design didn't arrive in one flash of clarity. It grew in layers: first a storage rule, then a set of object kinds, then public surfaces readable by both humans and machines, and finally a calmer visual language that lets the system speak without over-explaining itself. Looking back, progress felt quick mostly because earlier constraints narrowed later choices. Once markdown was canonical, each kind carried its own evidence standard, and agents proposed without editing directly, most remaining decisions became straightforward to make and respect.

The visual system follows that same restraint. The homepage opens directly onto the object kinds instead of a long pitch, the about page calls the site a public working surface, the agents page lists the structured entry points, and the privacy page states plainly that the static site doesn't track readers. Fewer panels, more whitespace, less dashboard chrome, and more focus on the writing itself keep metadata from drowning out the work.

## What this first post is for {#first-post last_verified="2026-05-09"}

As the first entry in `content/posts/`, this essay doubles as a real test object for the post schema, section freshness stamps, listings, and build pipeline instead of relying on a dummy fixture. More importantly, it documents why the site exists before it accumulates new habits of its own.

thinkinglabs is a bet that a personal site can do more than store finished essays. It can work as an instrument that makes honest thinking easier to keep up with: asking for confidence on predictions, evidence on claims, context on decisions, and dates on fresh sections, while letting agents widen attention without silently rewriting history. The real test comes later, when confident claims turn out wrong, predictions miss, decisions reverse, sections go stale, or an agent catches something I overlooked. If those moments feel less like embarrassment and more like routine maintenance, the instrument is doing its job.
