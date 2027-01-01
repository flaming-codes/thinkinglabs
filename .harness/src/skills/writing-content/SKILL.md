---
name: writing-content
description: Use when writing, rewriting, editing, or polishing prose, essays, posts, pages, titles, subtitles, OG metadata, newsletters, manifestos, explainers, or other public-facing content.
---

# Writing Content

Write clear, natural, emphatic, technically savvy prose. Aim for the cadence of a thoughtful engineer explaining an idea directly to peers: unhurried, specific, and grounded in real work.

## Voice & Flow

- **Natural flow:** Let thoughts, words, and sentences connect smoothly inside full paragraphs. Use contractions and everyday phrasing so the prose reads comfortably aloud.
- **No choppy or staccato writing:** Avoid overly short sentences stacked for effect, and avoid isolated one-line paragraphs engineered as punchlines or mic drops. End paragraphs and pieces calmly when the thought finishes.
- **Emphatic without gimmicks:** Lead with clear claims and concrete reasoning rather than reflexive hedges (`I think`, `I believe`, `it seems`, `arguably`). Reserve hedging for genuine uncertainty and name what remains open.
- **Technically savvy:** Ground points in real artifacts (diffs, schemas, tests, invariants, CI, permissions, pricing, runtime behavior). Avoid buzzwords and vague abstractions.

## Hard Rule: No AI-Typical Wording

Before finishing any text (body, title, subtitle, summary, or OG description), scan and rewrite any of the following into plainer, concrete wording:

- **Abstract glue/container verbs:** _it holds_, _holds the context_, _holds the job_, _holds up_ (when vague), _serves as_, _stands as_, _acts as a testament_, _underscores_, _highlights_, _showcases_, _captures_, _bridges_, _navigates_, _unpacks_, _leans into_, _shapes_.
- **Filler adverbs & intensifiers:** _quietly_, _genuinely_, _deeply_, _truly_, _fundamentally_, _increasingly_, _inherently_, _simply_.
- **Essay clichés:** _at its core_, _under the hood_, _in reality_, _when it comes down to it_, _the real question is_, _the interesting part is_, _the catch is_, _turns out to be_, _the takeaway_, _that said_, _in short_.
- **Inflated nouns & hype verbs:** _center of gravity_, _landscape_, _paradigm_, _ecosystem_, _tapestry_, _north star_, _delve_, _unlock_, _elevate_, _foster_, _seamless_, _leverage_ (as filler verb), _empower_, _revolutionize_, _game-changer_, _compelling_, _crucial_, _vital_, _pivotal_, _nuanced_, _resonate_. (Domain terms like _agent harness_ are fine as nouns.)
- **Rhetorical LLM crutches:** repeated _"not X, but Y"_ inversions (max one per piece), _"it's not about X, it's about Y"_, _"X isn't just Y, it's Z"_, and heavy em-dash chaining where commas, periods, or parentheses read more naturally.
- **Noun-list bloat:** Keep inline lists focused (roughly 3–5 concrete items).

If swapping a phrase for a plain verb (_is, has, does, uses, replaces, breaks, keeps, runs_) makes the sentence clearer, always make the swap.

## No SEO-Driven Structure

- Never optimize prose for search keywords, click-through formulas, or artificial scannability.
- Avoid keyword stuffing, repeated topic phrasing, listicle framing, and formulaic `Why X Matters` / `What Is X?` / FAQ sections.
- Only add section headings when a longer piece changes subject, and phrase them plainly for readers.

## Titles, Subtitles & Metadata

- **Titles:** State the actual observation or subject plainly. No punchlines, slogans, curiosity gaps, or SEO colon formulas.
- **Subtitles / `summary`:** Write one or two natural, connected sentences explaining what the piece works through. Do not repeat the title with synonyms or end on a kicker.
- **`og:title`:** Match the page title directly.
- **`og:description`:** Reuse `summary` or a clear natural sentence from the opening (about 1–2 connected sentences), free of teasers, CTAs, or keyword cramming.
- **`og:image:alt`:** Briefly describe what the card visibly shows (for example, the title and site name).

## Process

1. Infer audience, format, and intended effect from the prompt and surrounding context.
2. Preserve the source material's factual claims, core thesis, and genuine uncertainty unless asked for a substantive rewrite.
3. Draft or revise prose and any requested metadata (title, subtitle/summary, OG fields) following every rule above.
4. Run an explicit pass against the **Hard Rule: No AI-Typical Wording** list and check that sentences flow naturally without choppy fragments or punchlines.
5. Check repository schemas before adding frontmatter fields (for example, `thoughtSchema` only allows `title`, while `postSchema` supports `summary`).
6. Flag factual uncertainty, missing context, or assumptions that affect the result, and keep edits scoped to the user's request.
