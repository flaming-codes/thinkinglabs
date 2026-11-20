import type { APIRoute } from "astro";
import { z } from "zod";
import { KINDS } from "../schemas/kinds.ts";
import type { AgentContentMetadata } from "../lib/agent-metadata.ts";
import { KIND_REGISTRY, type KindRegistryEntry } from "../lib/registry.ts";
import { SITE_NAME } from "../lib/site.ts";

const agentMetadata = z.object({
  source_path: z.string(),
  html_url: z.string(),
  markdown_url: z.string(),
  source_url: z.url(),
  summary: z.string(),
  word_count: z.int().nonnegative(),
  approx_token_count: z.int().nonnegative(),
  token_estimate: z.literal("chars/4"),
}) satisfies z.ZodType<AgentContentMetadata>;

/** Describe the existing collection exports using their public registry and output schemas. */
export const GET: APIRoute = () => {
  const paths = Object.fromEntries(
    KINDS.filter((kind) => KIND_REGISTRY[kind].api).map((kind) => {
      const entry: KindRegistryEntry = KIND_REGISTRY[kind];
      const collection = z.array(
        z.object({
          id: z.string(),
          data: entry.schema,
          body: z.string(),
          agent_metadata: agentMetadata,
        }),
      );
      const schema = z.toJSONSchema(collection);
      delete schema.$schema;

      return [
        `/api/${kind}.json`,
        {
          get: {
            operationId: `list_${kind.replaceAll("-", "_")}`,
            summary: `List ${kind}`,
            description: `Fetch the complete public ${kind} collection. ${entry.description}`,
            responses: {
              "200": {
                description:
                  "Collection entries with validated frontmatter, Markdown, and source links.",
                content: { "application/json": { schema } },
              },
            },
          },
        },
      ];
    }),
  );
  return Response.json({
    openapi: "3.1.0",
    info: {
      title: `${SITE_NAME} collection API`,
      version: "1.0.0",
      description: "Read-only JSON exports of the public thinkinglabs collections.",
    },
    servers: [{ url: "/" }],
    paths,
  });
};
