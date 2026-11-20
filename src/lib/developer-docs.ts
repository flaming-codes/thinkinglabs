import { GITHUB_URL } from "./site.ts";
import { SURFACES } from "./surfaces.ts";

interface DocSection {
  readonly heading: string;
  readonly paragraphs?: readonly string[];
  readonly example?: { readonly language: string; readonly source: string };
  readonly links?: readonly {
    readonly label: string;
    readonly href: string;
    readonly description?: string;
  }[];
}

interface DeveloperDoc {
  readonly route: string;
  readonly title: string;
  readonly description: string;
  readonly sections: readonly DocSection[];
}

const API_DOC = {
  route: "/docs/api",
  title: "thinkinglabs API documentation",
  description:
    "Read claims, predictions, decisions, and other collections from the public thinkinglabs JSON API.",
  sections: [
    {
      heading: "Fetch a collection",
      paragraphs: [
        "Send an HTTP GET request to a collection endpoint. The API is public and requires no credentials. Each endpoint returns the whole collection as a JSON array.",
      ],
      example: { language: "sh", source: "curl -fsS https://thinkinglabs.run/api/claims.json" },
      links: [{ label: "OpenAPI description", href: "/openapi.json" }],
    },
    {
      heading: "Response fields",
      paragraphs: [
        "Each record has an id (the entry slug), data (validated frontmatter), body (source Markdown), and agent_metadata (links to the rendered page, Markdown, and source, plus an approximate token count). Fields inside data vary by collection.",
        "Follow agent_metadata.html_url when citing a record. For text or tag filtering, use query_view in a local MCP installation.",
      ],
      links: [
        { label: "thinkinglabs MCP server", href: "/docs/mcp" },
        { label: "Content schemas", href: `${GITHUB_URL}/tree/main/src/schemas` },
      ],
    },
    {
      heading: "Collection endpoints",
      links: SURFACES.filter(
        ({ url, section }) => section === "api" && !url.startsWith("/api/embed/"),
      ).map(({ url, description }) => ({ label: url, href: url, description })),
    },
  ],
} satisfies DeveloperDoc;

const MCP_DOC = {
  route: "/docs/mcp",
  title: "thinkinglabs MCP server",
  description:
    "Run the thinkinglabs MCP server from a local checkout to search claims, predictions, and decisions.",
  sections: [
    {
      heading: "Run the local stdio server",
      paragraphs: [
        "Install the repository dependencies with pnpm install. Configure your MCP client to launch the command below from the checkout.",
      ],
      example: { language: "sh", source: "pnpm mcp:thinkinglabs" },
      links: [
        {
          label: "Source and example client configuration",
          href: `${GITHUB_URL}/blob/main/docs/agents/mcp-server.md`,
        },
      ],
    },
    {
      heading: "Query the corpus",
      paragraphs: [
        'Call query_view with view set to "claims" and a limit. Add q for a text search or tags to narrow the results. Read thinkinglabs://predictions/calibration to compare confidence with resolved outcomes.',
        "For a complete collection without a checkout, use the public JSON API.",
      ],
      links: [
        { label: "thinkinglabs API documentation", href: API_DOC.route },
        { label: "Tools and resources", href: "/agents" },
      ],
    },
    {
      heading: "Run locally over Streamable HTTP",
      paragraphs: [
        "Start the standalone HTTP transport and point your client to http://127.0.0.1:8787/mcp.",
      ],
      example: { language: "sh", source: "pnpm mcp:thinkinglabs:http" },
      links: [
        {
          label: "Standalone HTTP configuration",
          href: `${GITHUB_URL}/blob/main/docs/agents/mcp-http-server.md`,
        },
      ],
    },
  ],
} satisfies DeveloperDoc;

/** Public developer guides shared by the HTML routes, Markdown views, and sitemap. */
export const DEVELOPER_DOCS: readonly DeveloperDoc[] = [API_DOC, MCP_DOC];

/** Render the same guide content as standalone Markdown. */
export function developerDocMarkdown(doc: DeveloperDoc): string {
  const lines = [`# ${doc.title}`, "", doc.description];
  for (const { heading, paragraphs, example, links } of doc.sections) {
    lines.push("", `## ${heading}`);
    for (const paragraph of paragraphs ?? []) lines.push("", paragraph);
    if (example) lines.push("", `\`\`\`${example.language}`, example.source, "```");
    if (links) {
      lines.push(
        "",
        ...links.map(
          ({ label, href, description }) =>
            `- [${label}](${href})${description ? `: ${description}` : ""}`,
        ),
      );
    }
  }
  return lines.join("\n");
}
