import { KINDS, type Kind } from "../schemas/index.ts";
import { KIND_REGISTRY, LISTING_KINDS, type KindRegistryEntry } from "./registry.ts";

export { LISTING_KINDS } from "./registry.ts";

/** Widened registry entry used for surface derivation; the strict literal type narrows too aggressively for `??` fallbacks. */
type KindSpecRuntime = KindRegistryEntry & {
  readonly listingTitle: string;
  readonly detailTitle: string;
  readonly detailDescription: string;
  readonly apiTitle?: string;
  readonly apiDescription?: string;
};

/** Single inventory of public surfaces; consumed by both top nav and `llms.txt` so the list never drifts. */
export interface Surface {
  readonly title: string;
  readonly url: string;
  readonly description: string;
  readonly section: "page" | "listing" | "detail" | "api" | "data" | "feed";
  readonly optionalPublicFile?: string;
}

/** Display order for kind-derived sections in `llms.txt` and the homepage; preserves the historical ordering of the hand-rolled inventory. */
const LISTING_DISPLAY_ORDER = [
  "claims",
  "thoughts",
  "inputs",
  "observations",
  "projects",
  "predictions",
  "changed-my-mind",
  "decisions",
  "questions",
  "posts",
] as const satisfies ReadonlyArray<Kind>;

const LISTING_ORDERED: ReadonlyArray<Kind> = LISTING_DISPLAY_ORDER.filter((k) =>
  LISTING_KINDS.includes(k),
);

/** Display order for detail-pattern surfaces; matches the historical hand-rolled inventory. */
const DETAIL_DISPLAY_ORDER = [
  "claims",
  "inputs",
  "observations",
  "thoughts",
  "projects",
  "predictions",
  "changed-my-mind",
  "decisions",
  "questions",
  "posts",
] as const satisfies ReadonlyArray<Kind>;

const DETAIL_ORDERED: ReadonlyArray<Kind> = DETAIL_DISPLAY_ORDER.filter((k) =>
  LISTING_KINDS.includes(k),
);

/** Display order for API surfaces: listing APIs keep historical order; non-nav API kinds append in canonical kind order. */
const API_ORDERED: ReadonlyArray<Kind> = [
  ...LISTING_ORDERED.filter((k) => KIND_REGISTRY[k].api),
  ...KINDS.filter((k) => KIND_REGISTRY[k].api && !LISTING_KINDS.includes(k)),
];

/** Static (non-per-kind) page surfaces; ordering reflects rendering order in `llms.txt` and top nav. */
const STATIC_PAGES: ReadonlyArray<Surface> = [
  {
    title: "Home",
    url: "/",
    description: "About the public knowledge base and how to use it.",
    section: "page",
  },
  { title: "Now", url: "/now", description: "What I'm currently focused on.", section: "page" },
  {
    title: "About",
    url: "/about",
    description: "About this site and the author.",
    section: "page",
  },
  {
    title: "For agents",
    url: "/agents",
    description: "MCP server, llms.txt, JSON APIs, and feed surfaces.",
    section: "page",
  },
  {
    title: "Contact",
    url: "/contact",
    description: "Human-readable contact surface.",
    section: "page",
  },
];

/** Standalone (non-listing, non-detail) page surfaces appended after kind sections. */
const EXTRA_PAGES: ReadonlyArray<Surface> = [
  {
    title: "thinkinglabs API documentation",
    url: "/docs/api",
    description: "Public JSON collections and their response format.",
    section: "page",
  },
  {
    title: "thinkinglabs MCP server",
    url: "/docs/mcp",
    description: "Run the local MCP server over stdio or Streamable HTTP.",
    section: "page",
  },
  {
    title: "Calibration",
    url: "/predictions/calibration",
    description: "Stated confidence vs realized accuracy.",
    section: "page",
  },
  {
    title: "Graph",
    url: "/graph",
    description: "Full-screen 3D rendering of the knowledge network.",
    section: "page",
  },
];

/** Static data and feed surfaces appended after the per-kind sections. */
const TAIL_SURFACES: ReadonlyArray<Surface> = [
  {
    title: "OpenAPI description",
    url: "/openapi.json",
    description: "Operations and response schemas for the public collection API.",
    section: "data",
  },
  {
    title: "Prediction calibration embed JSON",
    url: "/api/embed/prediction-calibration-logger.json",
    description: "Static payload for the local calibration embedded tool.",
    section: "api",
  },
  {
    title: "Contact JSON",
    url: "/contact.json",
    description: "Structured contact surface.",
    section: "data",
  },
  {
    title: "llms.txt",
    url: "/llms.txt",
    description: "Agent-readable surface index.",
    section: "data",
  },
  {
    title: "llms-full.txt",
    url: "/llms-full.txt",
    description: "Comprehensive single-context full-text ingestion corpus for AI models.",
    section: "data",
  },
  {
    title: "skill.md",
    url: "/skill.md",
    description: "Capability signaling for agents integrating with the public corpus.",
    section: "data",
  },
  {
    title: "agent-permissions.json",
    url: "/agent-permissions.json",
    description: "Automated-access policy, preferred entrypoints, and rate-limit guidance.",
    section: "data",
  },
  {
    title: "Brain-diff (Atom)",
    url: "/feed/brain-diff.xml",
    description:
      "Substantive changes across tracked content (generated locally by `pnpm artifacts:scored`, or unscored by `pnpm artifacts`).",
    section: "feed",
    optionalPublicFile: "feed/brain-diff.xml",
  },
  {
    title: "Brain-diff (JSON)",
    url: "/feed/brain-diff.json",
    description:
      "Substantive changes as JSON (generated locally by `pnpm artifacts:scored`, or unscored by `pnpm artifacts`).",
    section: "feed",
    optionalPublicFile: "feed/brain-diff.json",
  },
  {
    title: "Brain-diff predictions resolved",
    url: "/feed/brain-diff-predictions-resolved.json",
    description: "Prediction resolution changes from the local brain-diff artifact run.",
    section: "feed",
    optionalPublicFile: "feed/brain-diff-predictions-resolved.json",
  },
  {
    title: "Brain-diff claims revised",
    url: "/feed/brain-diff-claims-revised.json",
    description:
      "Claim creation, revision, and deprecation changes from the local brain-diff artifact run.",
    section: "feed",
    optionalPublicFile: "feed/brain-diff-claims-revised.json",
  },
  {
    title: "Brain-diff decisions reversed",
    url: "/feed/brain-diff-decisions-reversed.json",
    description: "Decision reversal changes from the local brain-diff artifact run.",
    section: "feed",
    optionalPublicFile: "feed/brain-diff-decisions-reversed.json",
  },
  {
    title: "Predictions resolved",
    url: "/feed/predictions-resolved.json",
    description:
      "JSON Feed 1.1 for predictions transitioning out of pending (regenerated every site build).",
    section: "feed",
  },
  {
    title: "Claims revised",
    url: "/feed/claims-revised.json",
    description:
      "JSON Feed 1.1 for claims with non-active status or supersedes/superseded_by links (regenerated every site build).",
    section: "feed",
  },
  {
    title: "Decisions reversed",
    url: "/feed/decisions-reversed.json",
    description:
      "JSON Feed 1.1 for decisions marked reversed/superseded or with a `reverses` link (regenerated every site build).",
    section: "feed",
  },
];

/** Per-kind listing surface derived from the registry. */
function listingSurface(kind: Kind): Surface {
  const spec = KIND_REGISTRY[kind] as KindSpecRuntime;
  if (!spec.route) throw new Error(`registry: kind "${kind}" has nav=true but no route`);
  return {
    title: spec.listingTitle,
    url: spec.route,
    description: spec.description,
    section: "listing",
  };
}

/** Per-kind detail surface derived from the registry. */
function detailSurface(kind: Kind): Surface {
  const spec = KIND_REGISTRY[kind] as KindSpecRuntime;
  if (!spec.route) throw new Error(`registry: kind "${kind}" has nav=true but no route`);
  return {
    title: spec.detailTitle,
    url: `${spec.route}/<slug>`,
    description: spec.detailDescription,
    section: "detail",
  };
}

/** Per-kind JSON API surface derived from the registry. */
function apiSurface(kind: Kind): Surface | null {
  const spec = KIND_REGISTRY[kind] as KindSpecRuntime;
  if (!spec.api) return null;
  return {
    title: spec.apiTitle ?? `${spec.listingTitle} JSON`,
    url: `/api/${kind}.json`,
    description: spec.apiDescription ?? `All ${kind} as JSON.`,
    section: "api",
  };
}

/** Stable inventory; ordering is the rendering order in `llms.txt` and homepage nav. */
export const SURFACES: ReadonlyArray<Surface> = [
  ...STATIC_PAGES,
  ...LISTING_ORDERED.map(listingSurface),
  ...EXTRA_PAGES,
  ...DETAIL_ORDERED.map(detailSurface),
  ...API_ORDERED.map(apiSurface).filter((s): s is Surface => s !== null),
  ...TAIL_SURFACES,
];

/** Human title per surface section; single source for both nav grouping and llms.txt headings. */
export const SECTION_TITLES = {
  page: "Pages",
  listing: "Listings",
  detail: "Detail patterns",
  api: "JSON APIs",
  data: "Data files",
  feed: "Feeds",
} as const satisfies Record<Surface["section"], string>;

/** Order sections render in `llms.txt`; the coverage assertion below catches new sections that lack placement. */
export const SECTION_ORDER = [
  "page",
  "listing",
  "detail",
  "api",
  "data",
  "feed",
] as const satisfies ReadonlyArray<Surface["section"]>;

type MissingSection = Exclude<Surface["section"], (typeof SECTION_ORDER)[number]>;
const _sectionOrderCoverage: MissingSection extends never ? true : never = true;
void _sectionOrderCoverage;

/** Subset shown in the top navigation; keeps nav focused on landings, not detail patterns. */
export const NAV_SURFACES: ReadonlyArray<Surface> = SURFACES.filter(
  (s) =>
    s.section === "listing" ||
    (s.section === "page" && s.url !== "/" && !s.url.startsWith("/docs/")),
);
