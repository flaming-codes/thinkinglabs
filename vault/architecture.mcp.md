---
id: architecture.mcp
title: MCP architecture
desc: The stdio and HTTP transports share one MCP server factory and store.
status: active
owner: Tom Wild
audience: [agents, engineering]
last_verified: 2026-11-20
ttl_days: 180
layer: architecture
code_refs:
  - file: servers/thinkinglabs-mcp/server.ts
    symbol: createThinkinglabsMcpServer
    kind: function
    namespace: value
  - file: servers/thinkinglabs-mcp/store.ts
    symbol: queryView
    kind: function
    namespace: value
  - file: servers/thinkinglabs-mcp-http/server.ts
    symbol: startMcpHttpServer
    kind: function
    namespace: value
tags: [architecture, mcp, agents]
---

# MCP architecture

Both MCP transports use `createThinkinglabsMcpServer`. Behavior shared by stdio
and HTTP belongs in the factory or store. HTTP-only concerns such as CORS,
body-size caps, DNS-rebinding protection, and rate limiting stay in the HTTP
transport.

The HTTP transport is secure by default: Host validation always runs (an
implicit loopback allowlist when `MCP_HTTP_ALLOWED_HOSTS` is empty; a wildcard
bind refuses to start without one), any request carrying a non-allowlisted
`Origin` header is rejected, the CORS wildcard is never emitted, and the
rate-limit key uses the last (proxy-appended) `X-Forwarded-For` entry when
`MCP_HTTP_TRUST_PROXY=1`. See `docs/agents/mcp-http-server.md`.

The static deployment in [[deployment]] publishes a setup guide at `/docs/mcp`.
Clients can run the stdio transport locally or start the standalone HTTP runtime.
The public static site has no remote MCP endpoint.

The MCP store prefers `dist/index.sqlite` and falls back to validated markdown
through the index builder when the derived index is absent.

MCP resources and `query_view` targets are derived from public views and
`KIND_REGISTRY`, but `provenance` is explicitly excluded from runtime MCP views
and detail resources. Keep the server public-only unless the auth contract
changes.

Most MCP tools are read-only or handoff-only: `contact.send` never sends mail.
`question.submit` is the exception; it writes structured reader answers to
`submissions/questions/<slug>/`, not to `content/` or `dist/index.sqlite`.
Submission fields are validated at the edge (`src/schemas/submission.ts`:
plain-text responder names, pointers without newlines or angle brackets) and
escaped again when triage renders them into markdown; `subscribe_brain_diff`
accepts only ref-like, ISO-date, or relative-age `since` values and walks at
most 200 commits per call.
