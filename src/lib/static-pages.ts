import { DEVELOPER_DOCS, developerDocMarkdown } from "./developer-docs.ts";
import { HOME_DESCRIPTION, HOME_SECTIONS, HOME_TITLE } from "./home.ts";

/** Best-fit jobs for agents querying the public corpus. */
export const AGENT_USE_CASES =
  "Use thinkinglabs when you need to trace a claim to its evidence, compare a prediction with what happened, or understand how a decision changed.";

const AGENT_GUIDANCE = [
  `${AGENT_USE_CASES} Start with [llms.txt](/llms.txt) to find the right collection or page.`,
  "For a known page with a Markdown version, append `.md` to its URL. Use `/index.md` for the homepage. For a full collection, fetch its JSON endpoint. If you have a local checkout, [run the MCP server](/docs/mcp.md) and call `query_view` to filter by text or tags. Follow the returned links to cite the original records.",
] as const;

/** Canonical static markdown page definitions and bodies shared between routes and full-text generators. */
export const STATIC_MARKDOWN_PAGES = [
  {
    route: "/",
    markdownSlug: "index",
    title: `thinkinglabs | ${HOME_TITLE}`,
    description: HOME_DESCRIPTION,
    body: [
      "# thinkinglabs",
      ...HOME_SECTIONS.flatMap(({ heading, paragraphs, links }) => [
        `## ${heading}`,
        ...paragraphs,
        links.map(({ label, href }) => `- [${label}](${href})`).join("\n"),
      ]),
    ].join("\n\n"),
  },
  {
    route: "/about",
    markdownSlug: "about",
    title: "About",
    description: "About this site and the author.",
    body: [
      "# About",
      "",
      "thinkinglabs is a public working surface.",
      "",
      "Canonical public content pages, listings, and selected static pages have agent-readable Markdown siblings: append `.md` to the slashless page URL, or use `/index.md` for the homepage.",
      "",
      "Detail variants preserve the source markdown body. Listing and static variants are compact summaries with contract-validated envelopes over the same repository-backed system that feeds the web UI, JSON APIs, SQLite index, feeds, and MCP surfaces.",
    ].join("\n"),
  },
  {
    route: "/agents",
    markdownSlug: "agents",
    title: "For agents",
    description: "MCP server, llms.txt, JSON APIs, and feed surfaces.",
    body: [
      "# For agents",
      "",
      "Agent-readable surfaces include `/llms.txt`, `/api/<kind>.json`, public feeds, and `.md` page variants. The MCP server is available from a local checkout.",
      "",
      "## When to use thinkinglabs",
      "",
      AGENT_GUIDANCE.join("\n\n"),
      "",
      "## Developer documentation",
      "",
      "- [thinkinglabs API docs](/docs/api.md)",
      "- [thinkinglabs MCP server](/docs/mcp.md)",
    ].join("\n"),
  },
  {
    route: "/brain-diff",
    markdownSlug: "brain-diff",
    title: "Brain diff",
    description: "Substantive changes across tracked content.",
    body: [
      "# Brain diff",
      "",
      "Brain diff feeds summarize substantive changes across tracked public content.",
    ].join("\n"),
  },
  {
    route: "/contact",
    markdownSlug: "contact",
    title: "Contact",
    description: "Human-readable contact surface.",
    body: [
      "# Contact",
      "",
      "The contact page is the human-readable contact surface. Structured contact data is available at `/contact.json`.",
    ].join("\n"),
  },
  {
    route: "/graph",
    markdownSlug: "graph",
    title: "Graph",
    description: "Full-screen 3D rendering of the knowledge network.",
    body: [
      "# Graph",
      "",
      "The graph page renders the public knowledge network. Use the collection APIs or MCP resources for structured graph-like traversal.",
    ].join("\n"),
  },
  {
    route: "/now",
    markdownSlug: "now",
    title: "Now",
    description: "Current focus.",
    body: [
      "# Now",
      "",
      "The now page summarizes current focus from public projects and recent inputs.",
    ].join("\n"),
  },
  {
    route: "/privacy",
    markdownSlug: "privacy",
    title: "Privacy",
    description: "Privacy notes for the static site.",
    body: [
      "# Privacy",
      "",
      "thinkinglabs is a static site generated from a public markdown repository. The published pages are prerendered from the repository.",
    ].join("\n"),
  },
  {
    route: "/predictions/calibration",
    markdownSlug: "predictions/calibration",
    title: "Prediction calibration",
    description: "Stated confidence vs realized accuracy.",
    body: [
      "# Prediction calibration",
      "",
      "The calibration page compares stated confidence against realized prediction outcomes.",
    ].join("\n"),
  },
  ...DEVELOPER_DOCS.map((doc) => ({
    route: doc.route,
    markdownSlug: doc.route.slice(1),
    title: doc.title,
    description: doc.description,
    body: developerDocMarkdown(doc),
  })),
] as const;
