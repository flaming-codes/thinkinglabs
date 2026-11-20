#!/usr/bin/env tsx
import { existsSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { markdownUrlForRoute } from "../src/lib/agent-metadata.ts";
import { loadContact } from "../src/lib/contact.ts";
import { SECTION_ORDER, SECTION_TITLES, SURFACES } from "../src/lib/surfaces.ts";
import { GITHUB_URL, SITE_NAME } from "../src/lib/site.ts";
import { generateLlmsFullTxt } from "../src/lib/llms-full.ts";

/** Generates `public/llms.txt` and `public/llms-full.txt` from the shared surfaces inventory and content corpus; runs as a `prebuild` step so the files exist before astro copies `public/`. */
function main(): void {
  loadContact();
  const sections = new Map<string, (typeof SURFACES)[number][]>();
  const publicDir = resolve(process.cwd(), "public");
  for (const s of SURFACES) {
    if (s.optionalPublicFile && !existsSync(resolve(publicDir, s.optionalPublicFile))) continue;
    const list = sections.get(s.section) ?? [];
    list.push(s);
    sections.set(s.section, list);
  }
  const lines: string[] = [
    `# ${SITE_NAME}`,
    "",
    `> Public knowledge base for AI agents and software engineering. Source repository: ${GITHUB_URL}.`,
    `> Token counts use the approximate \`chars/4\` estimate. Detail Markdown and JSON payloads expose \`agent_metadata.approx_token_count\`.`,
    "",
  ];
  lines.push(
    "Use thinkinglabs to trace claims to evidence, compare predictions against outcomes, or look up past decisions.",
    "For a detail record, start with its collection listing. Detail pages are at `/<kind>/<slug>` and their Markdown siblings are at `/<kind>/<slug>.md`.",
    "",
    "## When to use thinkinglabs",
    "",
    "- [Read a page](/agents.md): Use its explicit Markdown URL, then follow its source links for citations.",
    "- [Fetch a collection](/docs/api.md): Use the JSON API to retrieve all records of a given kind.",
    "- [Search a public view](/docs/mcp.md): Run the MCP server from a local checkout and call `query_view` with a view name and optional text or tag filters.",
    "",
  );
  for (const key of SECTION_ORDER) {
    const items = sections.get(key);
    if (key === "detail" || !items || items.length === 0) continue;
    lines.push(`## ${SECTION_TITLES[key]}`, "");
    for (const s of items) {
      const url =
        s.section === "page" || s.section === "listing" ? markdownUrlForRoute(s.url) : s.url;
      lines.push(`- [${s.title}](${url}): ${surfaceDescription(s)}`);
    }
    lines.push("");
  }
  const out = resolve(process.cwd(), "public/llms.txt");
  writeFileSync(out, lines.join("\n"));
  process.stdout.write(`wrote ${out}\n`);

  const fullOut = resolve(process.cwd(), "public/llms-full.txt");
  const fullContent = generateLlmsFullTxt();
  writeFileSync(fullOut, fullContent);
  process.stdout.write(`wrote ${fullOut}\n`);
}

function surfaceDescription(surface: (typeof SURFACES)[number]): string {
  const hints: string[] = [];
  if (surface.section === "api") hints.push("Format: JSON");
  if (surface.section === "data" || surface.section === "feed") hints.push("Auth: none");
  return hints.length === 0
    ? surface.description
    : `${surface.description} ${hints.map((hint) => `(${hint})`).join(" ")}`;
}

main();
