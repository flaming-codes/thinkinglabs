---
id: deployment
title: Deployment model
desc: Static site deployment is separate from the optional MCP HTTP runtime.
status: active
owner: Tom Wild
audience: [agents, engineering]
last_verified: 2026-11-20
ttl_days: 180
layer: deployment
tags: [deployment, static-site]
---

# Deployment model

The production website is a 100% static Astro build deployed as a DigitalOcean
App Platform Static Site. `.do/app.yaml` runs `pnpm build`, uploads `dist/`,
uses `index.html` and `404.html`, and sets build-time
`SITE_URL=https://thinkinglabs.run` and `NODE_VERSION=22`. Production does not
run Node for page rendering; `pnpm preview` / `astro preview` is local QA only.

DigitalOcean Static Sites have fixed cache behavior here: 24h at the CDN edge,
10s in browsers, and purge on deploy. Per-path headers are not supported in
this host setup.

The host serves Markdown at explicit file URLs, with `/index.md` for the home page.
The custom HTML error document returns HTTP 404 and links to the static Markdown
recovery guide at `/404.md`. The static host serves one representation per URL.

`wrangler.jsonc` configures an optional Cloudflare Worker that serves the
prerendered Markdown for requests to `/` and for origin 404s when clients prefer
`text/markdown`. It returns `Vary: Accept` on both representations and preserves
the HTTP 404 status. The static DigitalOcean deployment remains the origin.

Activating the Worker requires an active Cloudflare zone for `thinkinglabs.run`
and a custom-domain binding for the Worker. Set the Worker's `SITE_ORIGIN` to the
app's default HTTPS `.ondigitalocean.app` ingress. DigitalOcean's external-CDN
setup requires the CDN to manage the public TLS certificate. Validate HTML,
Markdown, and 404 responses on a test hostname before moving the apex.
The DigitalOcean deploy from `main` does not activate the Worker.

The MCP HTTP server described in [[architecture.mcp]] runs separately for local
or self-hosted use.
