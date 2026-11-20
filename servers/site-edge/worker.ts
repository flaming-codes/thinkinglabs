type FetchOrigin = (request: Request) => Promise<Response>;

function prefersMarkdown(accept: string | null): boolean {
  const qualities = new Map<string, number>();
  for (const range of (accept ?? "").toLowerCase().split(",")) {
    const [mediaType = "", ...parameters] = range.split(";");
    const type = mediaType.trim();
    const weight = parameters
      .map((parameter) => parameter.trim())
      .find((part) => /^q\s*=/.test(part));
    const quality = weight === undefined ? 1 : Number(weight.split("=")[1]);
    if (quality >= 0 && quality <= 1) {
      qualities.set(type, Math.max(qualities.get(type) ?? 0, quality));
    }
  }

  const markdown = qualities.get("text/markdown") ?? 0;
  const html = qualities.get("text/html") ?? qualities.get("text/*") ?? qualities.get("*/*") ?? 0;
  return markdown > 0 && markdown >= html;
}

function variesByAccept(response: Response): Response {
  const headers = new Headers(response.headers);
  const vary =
    headers
      .get("vary")
      ?.toLowerCase()
      .split(",")
      .map((field) => field.trim()) ?? [];
  if (!vary.includes("*") && !vary.includes("accept")) headers.append("vary", "Accept");
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

async function fetchMarkdown(
  request: Request,
  fetchOrigin: FetchOrigin,
  path: string,
): Promise<Response | undefined> {
  const response = await fetchOrigin(
    new Request(new URL(path, request.url), { method: request.method }),
  );
  if (
    response.status === 200 &&
    response.headers.get("content-type")?.split(";")[0] === "text/markdown"
  ) {
    return response;
  }
  await response.body?.cancel();
  return undefined;
}

/** Negotiate the homepage and origin 404s using the existing prerendered documents. */
async function serveSite(request: Request, fetchOrigin: FetchOrigin): Promise<Response> {
  if (request.method !== "GET" && request.method !== "HEAD") return fetchOrigin(request);

  const isHome = new URL(request.url).pathname === "/";
  const wantsMarkdown = prefersMarkdown(request.headers.get("accept"));
  if (isHome && wantsMarkdown) {
    const markdown = await fetchMarkdown(request, fetchOrigin, "/index.md");
    if (markdown) return variesByAccept(markdown);
  }

  const response = await fetchOrigin(request);
  if (response.status === 404 && wantsMarkdown) {
    const markdown = await fetchMarkdown(request, fetchOrigin, "/404.md");
    if (markdown) {
      await response.body?.cancel();
      const body = request.method === "HEAD" ? null : await markdown.text();
      const headers = new Headers({
        "content-type": "text/markdown; charset=utf-8",
        "cache-control": "no-store",
      });
      return variesByAccept(new Response(body, { status: 404, headers }));
    }
  }

  return isHome || response.status === 404 ? variesByAccept(response) : response;
}

export default {
  fetch(request: Request, env: { SITE_ORIGIN: string }): Promise<Response> {
    const origin = new URL(env.SITE_ORIGIN);
    return serveSite(request, async (incoming) => {
      const publicUrl = new URL(incoming.url);
      const upstream = new URL(origin);
      upstream.pathname = publicUrl.pathname;
      upstream.search = publicUrl.search;

      const forwarded = new Request(upstream, incoming);
      forwarded.headers.delete("host");
      const response = await fetch(forwarded, { redirect: "manual" });
      const location = response.headers.get("location");
      if (response.status < 300 || response.status >= 400 || !location) return response;

      const redirect = new URL(location, upstream);
      if (redirect.origin !== origin.origin) return response;

      redirect.protocol = publicUrl.protocol;
      redirect.host = publicUrl.host;
      redirect.port = publicUrl.port;
      const headers = new Headers(response.headers);
      headers.set("location", redirect.href);
      return new Response(response.body, { status: response.status, headers });
    });
  },
};
