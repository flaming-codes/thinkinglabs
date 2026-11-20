import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import worker from "../servers/site-edge/worker.ts";

const SITE_ORIGIN = "https://example.ondigitalocean.app";
const homeMarkdown = "# thinkinglabs\n\nA public knowledge base.";
const recoveryMarkdown = "# Page not found\n\nStart with [llms.txt](/llms.txt).";

function stubOrigin() {
  const origin = vi.fn(async (request: Request) => {
    const { pathname } = new URL(request.url);
    const documents: Record<string, [string, string]> = {
      "/": ["<h1>thinkinglabs</h1>", "text/html"],
      "/index.md": [homeMarkdown, "text/markdown"],
      "/404.md": [recoveryMarkdown, "text/markdown"],
      "/claims": ["<h1>Claims</h1>", "text/html"],
      "/api/claims.json": ["[]", "application/json"],
    };
    const document = documents[pathname];
    return new Response(
      request.method === "HEAD" ? null : (document?.[0] ?? "<h1>Not found</h1>"),
      {
        status: document ? 200 : 404,
        headers: { "content-type": document?.[1] ?? "text/html", vary: "Accept-Encoding" },
      },
    );
  });
  vi.stubGlobal("fetch", origin);
  return origin;
}

function requestSite(path: string, accept?: string, method = "GET") {
  return worker.fetch(
    new Request(`https://thinkinglabs.run${path}`, { method, headers: accept ? { accept } : {} }),
    { SITE_ORIGIN },
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("site edge Markdown negotiation", () => {
  it.each([
    ["text/markdown", "text/markdown", homeMarkdown],
    ["text/markdown;q=0.9, text/html;q=0.8", "text/markdown", homeMarkdown],
    ["text/html, text/markdown;q=0.5", "text/html", "<h1>thinkinglabs</h1>"],
    ["text/markdown;q=0, */*", "text/html", "<h1>thinkinglabs</h1>"],
    [undefined, "text/html", "<h1>thinkinglabs</h1>"],
  ])("serves the homepage for Accept %s", async (accept, type, body) => {
    const origin = stubOrigin();
    const response = await requestSite("/?ref=scan", accept);

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe(type);
    expect(response.headers.get("vary")).toBe("Accept-Encoding, Accept");
    expect(await response.text()).toBe(body);
    expect(origin.mock.calls.map(([request]) => request.url)).toEqual([
      SITE_ORIGIN + (type === "text/markdown" ? "/index.md" : "/?ref=scan"),
    ]);
  });

  it("keeps the error status and uses the appropriate recovery document", async () => {
    stubOrigin();

    const markdown = await requestSite("/nested/missing-page", "text/markdown");
    expect(markdown.status).toBe(404);
    expect(markdown.headers.get("content-type")).toBe("text/markdown; charset=utf-8");
    expect(markdown.headers.get("vary")).toBe("Accept");
    expect(await markdown.text()).toBe(recoveryMarkdown);

    const html = await requestSite("/nested/missing-page", "text/html");
    expect(html.status).toBe(404);
    expect(html.headers.get("vary")).toBe("Accept-Encoding, Accept");
    expect(await html.text()).toBe("<h1>Not found</h1>");
  });

  it("supports HEAD and preserves existing HTML, Markdown, and JSON routes", async () => {
    const origin = stubOrigin();
    const head = await requestSite("/", "text/markdown", "HEAD");
    expect(head.headers.get("content-type")).toBe("text/markdown");
    expect(await head.text()).toBe("");
    expect(origin.mock.calls[0]?.[0].method).toBe("HEAD");

    for (const [path, body] of [
      ["/claims", "<h1>Claims</h1>"],
      ["/404.md", recoveryMarkdown],
      ["/api/claims.json", "[]"],
    ] as const) {
      const response = await requestSite(path, "text/markdown");
      expect(response.status).toBe(200);
      expect(await response.text()).toBe(body);
    }
  });

  it("preserves the origin's response if the Markdown document is unavailable", async () => {
    const origin = stubOrigin();
    origin.mockResolvedValueOnce(new Response("<h1>Unavailable</h1>", { status: 503 }));

    const response = await requestSite("/", "text/markdown");
    expect(response.status).toBe(200);
    expect(response.headers.get("vary")).toBe("Accept-Encoding, Accept");
    expect(await response.text()).toBe("<h1>thinkinglabs</h1>");
  });

  it("keeps same-site redirects on the public hostname", async () => {
    const origin = stubOrigin();
    origin.mockResolvedValueOnce(
      new Response(null, { status: 301, headers: { location: SITE_ORIGIN + "/claims" } }),
    );

    const response = await requestSite("/claims/", "text/markdown");
    expect(response.status).toBe(301);
    expect(response.headers.get("location")).toBe("https://thinkinglabs.run/claims");
  });
});
