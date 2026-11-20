import type { APIRoute } from "astro";

/** Pre-render the public automated-access policy as a static JSON file. */
export const prerender = true;

const permissions = {
  version: "0.1",
  site: "https://thinkinglabs.run",
  policy: "public-read",
  automated_access: {
    read_public_pages: true,
    read_markdown_variants: true,
    read_json_apis: true,
    use_mcp_endpoint: false,
    submit_questions: false,
    send_contact_messages: false,
    train_models: true,
  },
  preferred_entrypoints: ["/llms.txt", "/index.md", "/agents.md", "/skill.md", "/api/<kind>.json"],
  rate_limits: {
    guidance:
      "Be polite. Prefer llms.txt, Markdown variants, JSON APIs, and feeds for automated access.",
  },
  contact: {
    human_surface: "/contact",
    structured_surface: "/contact.json",
  },
} as const;

/** Return the automated-access policy and preferred machine-readable entrypoints. */
export const GET: APIRoute = () =>
  new Response(`${JSON.stringify(permissions, null, 2)}\n`, {
    headers: {
      "content-type": "application/json; charset=utf-8",
    },
  });
