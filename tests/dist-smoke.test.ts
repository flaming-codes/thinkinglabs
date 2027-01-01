import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vite-plus/test";
import { KIND_REGISTRY } from "../src/lib/registry.ts";
import { KINDS } from "../src/schemas/index.ts";

const DIST_DIR = path.resolve(process.cwd(), "dist");
const hasDist = existsSync(DIST_DIR);

function readDist(relativePath: string): string {
  return readFileSync(path.join(DIST_DIR, relativePath), "utf8");
}

function distExists(relativePath: string): boolean {
  return existsSync(path.join(DIST_DIR, relativePath));
}

describe.skipIf(!hasDist)("built static artifacts smoke tests", () => {
  const publicKinds = KINDS.filter((kind) => KIND_REGISTRY[kind].api);

  for (const kind of publicKinds) {
    it(`/api/${kind}.json exists and contains a JSON array`, () => {
      const file = `api/${kind}.json`;
      expect(distExists(file)).toBe(true);
      const body: unknown = JSON.parse(readDist(file));
      expect(Array.isArray(body)).toBe(true);
    });
  }

  it("does not expose /api/provenance.json", () => {
    expect(distExists("api/provenance.json")).toBe(false);
  });

  it("exposes the prediction calibration embed JSON object", () => {
    const file = "api/embed/prediction-calibration-logger.json";
    expect(distExists(file)).toBe(true);
    const body: unknown = JSON.parse(readDist(file));
    expect(body).toEqual(expect.any(Object));
    expect(Array.isArray(body)).toBe(false);
  });

  it("serves static Markdown alternates and agent guidance files", () => {
    for (const [file, marker] of [
      ["index.md", "# thinkinglabs"],
      ["agents.md", "# For agents"],
      ["docs/api.md", "# thinkinglabs API documentation"],
      ["docs/mcp.md", "# thinkinglabs MCP server"],
      ["404.md", "# Page not found"],
      ["llms.txt", "## When to use thinkinglabs"],
      ["skill.md", "pnpm mcp:thinkinglabs"],
    ] as const) {
      expect(distExists(file), `missing ${file}`).toBe(true);
      expect(readDist(file)).toContain(marker);
    }

    expect(readDist("404.md")).toContain("](/sitemap.xml)");
    expect(readDist("docs/api.md")).toContain("](/openapi.json)");
    expect(readDist("llms.txt")).toContain("](/openapi.json)");
    expect(readDist("llms.txt")).toContain("/docs/api.md");
    expect(readDist("llms.txt")).toContain("/docs/mcp.md");
  });

  it("publishes agent-permissions.json without advertising public MCP endpoints", () => {
    const policy = JSON.parse(readDist("agent-permissions.json")) as Record<string, unknown>;
    expect(policy).toMatchObject({
      automated_access: { use_mcp_endpoint: false, submit_questions: false },
      preferred_entrypoints: expect.arrayContaining(["/index.md", "/agents.md"]),
    });

    for (const forbidden of [".well-known/mcp.json", ".well-known/mcp/server-card.json", "mcp"]) {
      expect(distExists(forbidden), `unexpected public MCP artifact ${forbidden}`).toBe(false);
    }
  });

  it("lists developer docs in sitemap.xml", () => {
    const sitemap = readDist("sitemap.xml");
    expect(sitemap).toContain("<loc>https://thinkinglabs.run/docs/api</loc>");
    expect(sitemap).toContain("<loc>https://thinkinglabs.run/docs/mcp</loc>");
  });

  it("publishes a valid OpenAPI 3.1 description matching public API collections", () => {
    const spec = JSON.parse(readDist("openapi.json")) as {
      openapi: string;
      paths: Record<string, { get: { operationId: string; responses: Record<string, unknown> } }>;
    };
    expect(spec.openapi).toBe("3.1.0");

    const publicPaths = publicKinds.map((kind) => `/api/${kind}.json`);
    expect(Object.keys(spec.paths)).toEqual(publicPaths);

    const operationIds = new Set<string>();
    for (const apiPath of publicPaths) {
      const operation = spec.paths[apiPath]?.get;
      expect(operation).toBeDefined();
      expect(operation!.operationId).toMatch(/^list_/);
      operationIds.add(operation!.operationId);
      expect(operation!.responses["200"]).toMatchObject({
        content: {
          "application/json": {
            schema: {
              type: "array",
              items: {
                required: ["id", "data", "body", "agent_metadata"],
                properties: { data: { type: "object" } },
              },
            },
          },
        },
      });
    }
    expect(operationIds.size).toBe(publicPaths.length);
  });
});
