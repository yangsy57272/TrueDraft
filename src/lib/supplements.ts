import { z } from "zod";

/** The current application cycle for supplemental essay prompts. */
export const SUPPLEMENT_CYCLE = "2026-2027";
export const SUPPLEMENT_STATUSES = ["confirmed", "coming_soon", "none", "portal"] as const;

const promptSchema = z.object({
  order: z.number().int().min(1).max(50),
  prompt: z.string().trim().min(5).max(4000),
  limitText: z.string().max(80).nullable(),
  limit: z.number().int().min(1).max(10000).nullable(),
  unit: z.enum(["words", "characters"]).nullable(),
  requirement: z.string().max(200).nullable(),
  notes: z.string().max(1000).nullable(),
  wording: z.enum(["official", "summary"]).optional(),
  sourceUrl: z.url().optional(),
});

export const supplementFileSchema = z.object({
  cycle: z.string().regex(/^\d{4}-\d{4}$/),
  description: z.string(),
  provenance: z.string().min(20),
  compiledListUpdated: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  promptSets: z.record(z.string(), z.array(promptSchema)).default({}),
  schools: z.array(
    z
      .object({
        unitid: z.string().regex(/^\d+$/).nullable(),
        slug: z.string().regex(/^[a-z0-9-]+$/).optional(),
        verification: z.object({
          checkedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
          note: z.string().max(2000),
          result: z.enum(["public_page", "search_evidence", "reported", "unavailable"]).optional(),
          httpStatus: z.number().int().optional(),
          referenceUrl: z.url().startsWith("https://").optional(),
        }).refine(v => v.result !== "reported" || Boolean(v.referenceUrl), { message: "An external report needs a source link" }).optional(),
        directoryName: z.string(),
        sheetName: z.string(),
        status: z.enum(SUPPLEMENT_STATUSES),
        sourceUrl: z.url().nullable(),
        /** Optional external guide (College Essay Guy's free article), linked with attribution, never copied. */
        guideUrl: z.url().startsWith("https://www.collegeessayguy.com/").nullable(),
        prompts: z.array(promptSchema),
        promptSet: z.string().optional(),
      })
      .refine((s) => Boolean(s.unitid || s.slug), { message: "school needs a UNITID or slug" })
      .refine((s) => (s.status === "confirmed" ? s.prompts.length > 0 || Boolean(s.promptSet) : s.prompts.length === 0 && !s.promptSet), {
        message: "confirmed schools need prompts; others must have none",
      })
      .refine((s) => s.prompts.every((p, i) => p.order === i + 1), { message: "prompt order must be 1..n" })
      .refine((s) => s.prompts.every((p) => (p.limit == null) === (p.unit == null)), { message: "limit and unit go together" }),
  ),
}).superRefine((doc, context) => {
  for (const [index, entry] of doc.schools.entries()) {
    if (entry.promptSet && !doc.promptSets[entry.promptSet]?.length) {
      context.addIssue({ code: "custom", path: ["schools", index, "promptSet"], message: "Unknown or empty prompt set" });
    }
  }
}).transform((doc) => ({
  ...doc,
  schools: doc.schools.map((entry) => ({ ...entry, prompts: entry.promptSet ? doc.promptSets[entry.promptSet] : entry.prompts })),
}));
export type SupplementFile = z.infer<typeof supplementFileSchema>;

/**
 * The word limit to pre-fill in the essay form. Character limits are not word limits, so they are
 * left blank (the limit stays visible in the prompt text instead).
 */
export function wordLimitFor(p: { limit: number | null; unit: "words" | "characters" | null }) {
  return p.unit === "words" && p.limit != null && p.limit <= 5000 ? p.limit : null;
}

/** Text used when prefilling a workspace; character limits are retained in the prompt. */
export function supplementPromptText(p: { prompt: string; unit: "words" | "characters" | null; limitText: string | null }) {
  return (p.unit === "characters" && p.limitText ? `${p.prompt}\n\n(${p.limitText})` : p.prompt).slice(0, 4000).trim();
}

/** Match older saved workspaces by their linked school and prompt, including character-limit text. */
export function matchesSupplementPrompt(text: string, prompt: string) {
  const normal = (value: string) => value.replace(/\s+/g, " ").trim().toLowerCase();
  return normal(text) === normal(prompt) || normal(text).startsWith(`${normal(prompt)} (`);
}

/** Some catalog entries are application fields or submissions rather than essay drafts. */
export function isStructuredSupplementTask(p: { prompt: string; unit: "words" | "characters" | null; notes?: string | null }) {
  return p.unit === null && (/\b(?:selection question|structured activity section|structured fields)\b/i.test(p.notes ?? "") || /\b(submit|upload|provide|record)\b.{0,90}\b(graded.{0,15}paper|portfolio|video|résumé|resume|transcript)\b/i.test(p.prompt));
}
