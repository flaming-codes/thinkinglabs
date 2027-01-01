import { GITHUB_PROFILE_URL, GITHUB_URL } from "./site.ts";

/** Descriptive title for search and page metadata. */
export const HOME_TITLE = "Public knowledge base for AI and software engineering";
/** Summary of the public corpus for discovery metadata. */
export const HOME_DESCRIPTION =
  "Tom’s public knowledge base for AI agents, software engineering, and the decisions behind his work.";
/** Topics visible in the homepage copy and represented in structured data. */
export const HOME_KEYWORDS = ["public knowledge base", "AI agents", "software engineering"];

/** Homepage introduction shared by the HTML and Markdown representations. */
export const HOME_SECTIONS = [
  {
    heading: "What’s in the public knowledge base",
    paragraphs: [
      "thinkinglabs is where I record what I’m learning about AI agents, software engineering, and how teams work with both. The public knowledge base connects notes from projects and reading with the claims, decisions, and predictions they inform.",
      "Claims include confidence estimates and links to their evidence. Predictions record what I expected to happen and how it turned out. Decisions and changed-my-mind entries trace what I chose, what I later revised, and what led me to reconsider.",
    ],
    links: [
      { label: "Read the claims", href: "/claims" },
      { label: "See prediction calibration", href: "/predictions/calibration" },
      { label: "Browse the inputs", href: "/inputs" },
      { label: "Explore the graph", href: "/graph" },
    ],
  },
  {
    heading: "Read and query the corpus",
    paragraphs: [
      "Start with the agent guide to find readable Markdown, JSON collections, and update feeds. Use the thinkinglabs API to fetch a full collection, or run the local thinkinglabs MCP server to filter a public view and retrieve the records that support it.",
    ],
    links: [
      { label: "Agent guide", href: "/agents" },
      { label: "thinkinglabs API docs", href: "/docs/api" },
      { label: "thinkinglabs MCP server", href: "/docs/mcp" },
      { label: "GitHub profile", href: GITHUB_PROFILE_URL },
      { label: "Source repository", href: GITHUB_URL },
      { label: "Privacy", href: "/privacy" },
    ],
  },
] as const;
