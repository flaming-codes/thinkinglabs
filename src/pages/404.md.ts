import type { APIRoute } from "astro";

/** Publish a Markdown recovery guide linked from the HTML 404 page. */
export const GET: APIRoute = () =>
  new Response(
    "# Page not found\n\nThe requested page could not be found. Browse the [thinkinglabs sitemap](/sitemap.xml) or start with [llms.txt](/llms.txt).\n",
    { headers: { "content-type": "text/markdown; charset=utf-8" } },
  );
