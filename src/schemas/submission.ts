import { z } from "zod";

/** Reader-displayed name: plain text only (letters, numbers, spaces, . ' -) so a submission cannot inject markdown or HTML through the generated answer heading; newlines and markup metacharacters are rejected at the edge. */
const responderNameSchema = z
  .string()
  .min(1)
  .max(120)
  .regex(
    /^[\p{L}\p{N}](?:[\p{L}\p{N} .'’-]*[\p{L}\p{N}.'])?$/u,
    "name must be plain text: letters, numbers, spaces and . ' - only",
  );

/** One submission pointer: newlines, angle brackets, backticks and backslashes are rejected at the edge; markup metacharacters that appear in legitimate URLs (parentheses, brackets) are neutralized when the pointer is rendered. */
const pointerSchema = z
  .string()
  .min(1)
  .max(500)
  .refine(
    (p) => !/[\r\n<>`\\]/.test(p),
    "pointer must not contain newlines, angle brackets, backticks or backslashes",
  );

/** Reader-submitted answer to an open question; minimal fields the agent triages. */
export const submissionSchema = z.object({
  questionSlug: z.string().min(1),
  receivedAt: z.string(),
  responder: z.object({
    name: responderNameSchema,
    affiliation: z.string().max(200).optional(),
    contact: z.string().max(320).optional(),
    credentials: z.string().max(2000).optional(),
  }),
  body: z.string().min(1).max(20_000),
  pointers: z.array(pointerSchema).max(20).default([]),
});

/** Inferred type of a validated submission. */
export type Submission = z.infer<typeof submissionSchema>;
