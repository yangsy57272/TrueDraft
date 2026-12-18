import { z } from "zod";

export const MATERIAL_KINDS = ["story", "practice", "reference"] as const;
export const materialInputSchema = z.object({
  kind: z.enum(MATERIAL_KINDS),
  title: z.string().trim().min(1).max(180),
  body: z.string().trim().min(1).max(12000),
  tags: z.array(z.string().trim().min(1).max(80)).max(12).default([]),
  retrievalAllowed: z.boolean().default(false),
}).strict().refine(entry => entry.kind === "reference" || !entry.retrievalAllowed, { message: "Only explicitly selected references may reach AI" });
export const materialBatchSchema = z.object({ items: z.array(materialInputSchema).min(1).max(10) });
export type MaterialInput = z.infer<typeof materialInputSchema>;
export type MaterialView = MaterialInput & { id: string; createdAt: string; updatedAt: string };
export type MaterialSummary = Omit<MaterialView,"body"> & { excerpt: string };
export const PRIVATE_LIBRARY_FORMAT = "truedraft-private-library/v1";
