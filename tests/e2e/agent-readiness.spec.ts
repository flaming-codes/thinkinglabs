import { expect, test } from "@playwright/test";
import { KINDS } from "../../src/schemas/kinds.ts";
import { KIND_REGISTRY } from "../../src/lib/registry.ts";

test("serves meaningful homepage content and developer links without JavaScript", async ({
  browser,
}) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  await page.goto("/");
  const main = page.getByRole("main");
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("thinkinglabs");
  await expect(main.getByRole("heading", { level: 2 })).toHaveCount(2);
  expect((await main.locator("section p").allTextContents()).join(" ").length).toBeGreaterThan(500);
  await expect(page).toHaveTitle(/public knowledge base.*thinkinglabs/i);
  await expect(main.getByRole("link", { name: "GitHub profile" })).toHaveAttribute(
    "href",
    "https://github.com/flaming-codes",
  );
  for (const [path, name] of [
    ["/docs/api", "thinkinglabs API"],
    ["/docs/mcp", "thinkinglabs MCP server"],
  ] as const) {
    await expect(main.getByRole("link", { name: new RegExp(name) })).toHaveAttribute("href", path);
  }
  await page.close();
});

test("advertises and serves static Markdown alternates", async ({ page, request }) => {
  for (const [path, sibling, heading] of [
    ["/", "/index.md", "# thinkinglabs"],
    ["/agents", "/agents.md", "# For agents"],
    ["/docs/api", "/docs/api.md", "# thinkinglabs API documentation"],
    ["/docs/mcp", "/docs/mcp.md", "# thinkinglabs MCP server"],
  ] as const) {
    const html = await page.goto(path);
    expect(html?.status()).toBe(200);
    await expect(page.locator('link[rel="alternate"][type="text/markdown"]')).toHaveAttribute(
      "href",
      `https://thinkinglabs.run${sibling}`,
    );
    const markdown = await request.get(sibling);
    expect(markdown.status()).toBe(200);
    expect(await markdown.text()).toContain(heading);
  }
  await expect(page.locator('link[rel="describedby"]')).toHaveAttribute(
    "href",
    "https://thinkinglabs.run/llms.txt",
  );
});

test("keeps a proper HTML 404 with a direct Markdown recovery guide", async ({ page, request }) => {
  const response = await page.goto("/__agent-readiness-404");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("link", { name: "Markdown help" })).toHaveAttribute(
    "href",
    "/404.md",
  );
  await expect(page.getByRole("link", { name: "Agent index" })).toHaveAttribute(
    "href",
    "/llms.txt",
  );
  const guide = await request.get("/404.md");
  expect(guide.status()).toBe(200);
  expect(await guide.text()).toMatch(/^# Page not found[\s\S]+\]\(\/sitemap\.xml\)/);
});

test("publishes agent guidance and indexable developer docs", async ({ request }) => {
  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.ok()).toBe(true);
  for (const [path, heading] of [
    ["/docs/api", "thinkinglabs API documentation"],
    ["/docs/mcp", "thinkinglabs MCP server"],
  ] as const) {
    const page = await request.get(path);
    expect(page.ok()).toBe(true);
    const pageText = await page.text();
    expect(pageText).toContain(`<title>${heading} | thinkinglabs</title>`);
    expect(pageText).toMatch(new RegExp(`<h1[^>]*>${heading}</h1>`));
    expect(await sitemap.text()).toContain(`<loc>https://thinkinglabs.run${path}</loc>`);
  }

  for (const path of ["/agents.md", "/llms.txt"]) {
    const response = await request.get(path);
    expect(response.ok()).toBe(true);
    const body = await response.text();
    expect(body).toContain("## When to use thinkinglabs");
    expect(body).toContain("query_view");
    expect(body).toContain("/docs/api.md");
    expect(body).toContain("/docs/mcp.md");
  }
  const skill = await request.get("/skill.md");
  expect(await skill.text()).toContain("pnpm mcp:thinkinglabs");
  const policy = await request.get("/agent-permissions.json");
  expect(await policy.json()).toMatchObject({
    automated_access: { use_mcp_endpoint: false, submit_questions: false },
    preferred_entrypoints: expect.arrayContaining(["/index.md", "/agents.md"]),
  });
});

test("documents local MCP without advertising public MCP endpoints", async ({ page, request }) => {
  await page.goto("/docs/mcp");
  await expect(page.getByRole("heading", { name: "Run the local stdio server" })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Run locally over Streamable HTTP" }),
  ).toBeVisible();
  await expect(page.locator('link[rel="mcp"], link[rel="service-desc"]')).toHaveCount(0);

  for (const path of ["/.well-known/mcp.json", "/.well-known/mcp/server-card.json", "/mcp"]) {
    expect((await request.get(path)).status()).toBe(404);
  }
});

test("publishes an OpenAPI description of the reachable public collections", async ({
  request,
}) => {
  const response = await request.get("/openapi.json");
  expect(response.ok()).toBe(true);
  const spec = await response.json();
  expect(spec.openapi).toBe("3.1.0");

  const publicPaths = KINDS.filter((kind) => KIND_REGISTRY[kind].api).map(
    (kind) => `/api/${kind}.json`,
  );
  expect(Object.keys(spec.paths)).toEqual(publicPaths);
  const operationIds = new Set<string>();
  for (const path of publicPaths) {
    const operation = spec.paths[path].get;
    expect(operation.operationId).toMatch(/^list_/);
    operationIds.add(operation.operationId);
    expect(operation.responses["200"].content["application/json"].schema).toMatchObject({
      type: "array",
      items: {
        required: ["id", "data", "body", "agent_metadata"],
        properties: { data: { type: "object" } },
      },
    });
    const collection = await request.get(path);
    expect(collection.ok()).toBe(true);
    expect(await collection.json()).toBeInstanceOf(Array);
  }
  expect(operationIds.size).toBe(publicPaths.length);
  expect(await (await request.get("/docs/api.md")).text()).toContain("](/openapi.json)");
  expect(await (await request.get("/llms.txt")).text()).toContain("](/openapi.json)");
});
