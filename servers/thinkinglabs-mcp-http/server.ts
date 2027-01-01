import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import type { Transport } from "@modelcontextprotocol/sdk/shared/transport.js";
import { createThinkinglabsMcpServer } from "../thinkinglabs-mcp/server.ts";
import { createTokenBucket, type TokenBucket } from "./rate-limit.ts";

/** Configurable bits of the remote MCP HTTP server. Most fields fall back to safe defaults. */
export interface McpHttpServerOptions {
  /** Repo root passed through to the underlying MCP server factory. */
  readonly repoRoot: string;
  /** Bind address. Default `127.0.0.1` (loopback) — set to `0.0.0.0` only behind a known proxy. */
  readonly host?: string;
  /** TCP port. Default `8787`. */
  readonly port?: number;
  /** URL path the MCP endpoint lives at. Default `/mcp`. */
  readonly path?: string;
  /** Hostnames allowed in the `Host` header (DNS-rebinding protection). When empty, a loopback bind implicitly allows the loopback names; a wildcard bind refuses to start until an explicit allowlist is configured. */
  readonly allowedHosts?: ReadonlyArray<string>;
  /** Origins allowed for CORS and browser-request validation. When empty, any request carrying an `Origin` header is rejected (non-browser clients send none), and no CORS headers are emitted — the wildcard is never used. */
  readonly allowedOrigins?: ReadonlyArray<string>;
  /** Rate-limit knobs: `capacity` is the burst, `refillPerSecond` is steady-state RPS per IP. */
  readonly rateLimit?: { readonly capacity: number; readonly refillPerSecond: number };
  /** Trust `X-Forwarded-For` when computing the rate-limit key. Only enable behind a known proxy that appends the client IP; the last (proxy-appended) entry is used because earlier entries are client-supplied and spoofable. */
  readonly trustForwardedFor?: boolean;
}

/** Started HTTP MCP server with a stable shutdown handle. */
export interface McpHttpServerHandle {
  readonly server: Server;
  readonly url: string;
  readonly close: () => Promise<void>;
}

const DEFAULT_HOST = "127.0.0.1";
const DEFAULT_PORT = 8787;
const DEFAULT_PATH = "/mcp";
const MAX_BODY_BYTES = 1 << 20;
const REQUEST_TIMEOUT_MS = 30_000;

/** Host names that are always loopback; implicit allowlist members for loopback binds. */
const LOOPBACK_HOST_NAMES: ReadonlySet<string> = new Set(["localhost", "127.0.0.1", "::1"]);

/** Normalize a Host header value or allowlist entry: lowercase, port and brackets stripped. */
function normalizeHost(value: string): string {
  const trimmed = value.trim().toLowerCase();
  if (trimmed.startsWith("[")) {
    const end = trimmed.indexOf("]");
    return end === -1 ? trimmed : trimmed.slice(1, end);
  }
  return trimmed.split(":")[0] ?? "";
}

/** The Host allowlist actually enforced on every request. With no configured allowlist, a loopback bind implicitly allows the loopback names (local clients keep working, rebound attacker domains do not match), and a wildcard bind refuses to start: a network-reachable MCP server without an explicit Host allowlist is open to DNS-rebinding attacks from any website. */
function resolveHostAllowlist(
  configured: ReadonlyArray<string>,
  host: string,
): ReadonlySet<string> {
  if (configured.length > 0) return new Set(configured.map(normalizeHost));
  const bind = normalizeHost(host);
  if (bind === "" || bind === "0.0.0.0" || bind === "::") {
    throw new Error(
      "mcp-http: refusing to bind a wildcard address without an explicit allowedHosts allowlist (DNS-rebinding protection); set MCP_HTTP_ALLOWED_HOSTS",
    );
  }
  return new Set([bind, ...LOOPBACK_HOST_NAMES]);
}

/** Build and start a stateless Streamable-HTTP MCP server. */
export async function startMcpHttpServer(
  options: McpHttpServerOptions,
): Promise<McpHttpServerHandle> {
  const host = options.host ?? DEFAULT_HOST;
  const port = options.port ?? DEFAULT_PORT;
  const path = options.path ?? DEFAULT_PATH;
  const allowedOrigins = (options.allowedOrigins ?? []).filter((o) => o.length > 0);
  const hostAllowlist = resolveHostAllowlist(
    (options.allowedHosts ?? []).filter((h) => h.length > 0),
    host,
  );
  const rateLimit = options.rateLimit ?? { capacity: 30, refillPerSecond: 1 };
  const bucket = createTokenBucket(rateLimit);

  const httpServer = createServer((req, res) => {
    handle(req, res, {
      repoRoot: options.repoRoot,
      path,
      hostAllowlist,
      allowedOrigins,
      bucket,
      trustForwardedFor: options.trustForwardedFor === true,
    }).catch((error) => {
      if (!res.headersSent) {
        sendJsonRpcError(res, 500, "internal error", error);
      } else {
        try {
          res.end();
        } catch {
          /* socket already torn down */
        }
      }
    });
  });

  httpServer.on("clientError", (_err, socket) => {
    socket.end("HTTP/1.1 400 Bad Request\r\n\r\n");
    socket.destroy();
  });

  httpServer.requestTimeout = REQUEST_TIMEOUT_MS;

  await new Promise<void>((resolve, reject) => {
    httpServer.once("error", reject);
    httpServer.listen(port, host, () => {
      httpServer.off("error", reject);
      resolve();
    });
  });

  return {
    server: httpServer,
    url: `http://${host}:${port}${path}`,
    close: () =>
      new Promise<void>((resolve, reject) => {
        bucket.destroy();
        httpServer.closeAllConnections();
        httpServer.close((err) => (err ? reject(err) : resolve()));
      }),
  };
}

interface HandleContext {
  readonly repoRoot: string;
  readonly path: string;
  readonly hostAllowlist: ReadonlySet<string>;
  readonly allowedOrigins: ReadonlyArray<string>;
  readonly bucket: TokenBucket;
  readonly trustForwardedFor: boolean;
}

async function handle(
  req: IncomingMessage,
  res: ServerResponse,
  ctx: HandleContext,
): Promise<void> {
  const origin = headerString(req, "origin");

  //! Origin validation (cross-site / DNS-rebinding protection): any browser-supplied
  //! Origin must be explicitly allowlisted. Requests without an Origin header come from
  //! non-browser clients (CLIs, server-to-server) and pass through.
  if (origin !== undefined && !ctx.allowedOrigins.includes(origin)) {
    res.writeHead(403, { "content-type": "application/json" });
    res.end(JSON.stringify({ error: "forbidden" }));
    return;
  }
  applyCorsHeaders(res, origin, ctx.allowedOrigins);

  //! Host validation is always enforced against the allowlist (an implicit loopback
  //! allowlist when unconfigured), so DNS rebinding is blocked by default.
  const host = normalizeHost(headerString(req, "host") ?? "");
  if (!ctx.hostAllowlist.has(host)) {
    res.writeHead(403, { "content-type": "application/json" });
    res.end(JSON.stringify({ error: "forbidden" }));
    return;
  }

  if (req.method === "OPTIONS") {
    res.writeHead(204).end();
    return;
  }

  const url = new URL(req.url ?? "/", "http://localhost");

  if (url.pathname === "/healthz") {
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ status: "ok" }));
    return;
  }

  if (url.pathname !== ctx.path) {
    res.writeHead(404, { "content-type": "application/json" });
    res.end(JSON.stringify({ error: "not found" }));
    return;
  }

  if (req.method === "GET" || req.method === "DELETE") {
    res.setHeader("allow", "POST, OPTIONS");
    sendJsonRpcError(res, 405, "method not allowed");
    return;
  }

  if (req.method !== "POST") {
    res.setHeader("allow", "POST, OPTIONS");
    sendJsonRpcError(res, 405, "method not allowed");
    return;
  }

  const rateKey = clientKey(req, ctx.trustForwardedFor);
  if (!ctx.bucket.consume(rateKey)) {
    res.setHeader("retry-after", "1");
    sendJsonRpcError(res, 429, "rate limit exceeded");
    return;
  }

  let body: unknown;
  try {
    body = await readJsonBody(req);
  } catch (error) {
    sendJsonRpcError(res, 400, error instanceof Error ? error.message : "invalid body");
    return;
  }

  /** Omit `sessionIdGenerator` to enable stateless mode and satisfy exact optional types. */
  const transport = new StreamableHTTPServerTransport({
    enableJsonResponse: true,
  });
  const server = createThinkinglabsMcpServer({ repoRoot: ctx.repoRoot });

  res.on("close", () => {
    void transport.close();
    void server.close();
  });

  /** Cast through `Transport` because the SDK getter can return `undefined`. */
  await server.connect(transport as unknown as Transport);
  await transport.handleRequest(req, res, body);
}

/** Emit CORS headers only for an explicitly allowlisted Origin; the wildcard is never used, so a site that is not on the allowlist cannot read responses cross-origin. */
function applyCorsHeaders(
  res: ServerResponse,
  origin: string | undefined,
  allowedOrigins: ReadonlyArray<string>,
): void {
  if (origin === undefined || !allowedOrigins.includes(origin)) return;
  res.setHeader("access-control-allow-origin", origin);
  res.setHeader("vary", "origin");
  res.setHeader("access-control-allow-methods", "POST, OPTIONS");
  res.setHeader(
    "access-control-allow-headers",
    "content-type, mcp-session-id, mcp-protocol-version",
  );
  res.setHeader("access-control-expose-headers", "mcp-session-id, mcp-protocol-version");
  res.setHeader("access-control-max-age", "600");
}

async function readJsonBody(req: IncomingMessage): Promise<unknown> {
  const contentLengthHeader = headerString(req, "content-length");
  if (contentLengthHeader !== undefined) {
    const declared = Number(contentLengthHeader);
    if (Number.isFinite(declared) && declared > MAX_BODY_BYTES) {
      throw new Error("payload too large");
    }
  }
  const chunks: Buffer[] = [];
  let total = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk)
      ? chunk
      : Buffer.from(chunk as ArrayBuffer | SharedArrayBuffer);
    total += buf.byteLength;
    if (total > MAX_BODY_BYTES) throw new Error("payload too large");
    chunks.push(buf);
  }
  if (total === 0) return undefined;
  const text = Buffer.concat(chunks).toString("utf8");
  try {
    return JSON.parse(text);
  } catch {
    throw new Error("invalid json");
  }
}

function clientKey(req: IncomingMessage, trustForwardedFor: boolean): string {
  if (trustForwardedFor) {
    const forwarded = headerString(req, "x-forwarded-for");
    if (forwarded !== undefined && forwarded.length > 0) {
      //! Use the LAST entry: the one appended by the closest trusted proxy. Earlier
      //! entries are supplied by the client and spoofable, so keying on the first entry
      //! let callers evade the rate limit by rotating a fake header value.
      const entries = forwarded
        .split(",")
        .map((entry) => entry.trim())
        .filter((entry) => entry.length > 0);
      const last = entries[entries.length - 1];
      if (last !== undefined) return last;
    }
  }
  return req.socket.remoteAddress ?? "unknown";
}

function headerString(req: IncomingMessage, name: string): string | undefined {
  const raw = req.headers[name];
  if (raw === undefined) return undefined;
  if (Array.isArray(raw)) return raw[0];
  return raw;
}

function sendJsonRpcError(
  res: ServerResponse,
  status: number,
  message: string,
  cause?: unknown,
): void {
  if (res.headersSent) return;
  res.writeHead(status, { "content-type": "application/json" });
  const code = status === 429 ? -32029 : status === 405 ? -32000 : -32603;
  const detail = cause instanceof Error ? cause.message : undefined;
  res.end(
    JSON.stringify({
      jsonrpc: "2.0",
      error: { code, message, ...(detail ? { data: detail } : {}) },
      id: null,
    }),
  );
}
