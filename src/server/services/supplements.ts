import "server-only";
import { and, asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { school, schoolSupplements } from "@/db/schema";
import { SUPPLEMENT_CYCLE } from "@/lib/supplements";

/** This cycle's supplemental essay prompts for one school, or null when none were imported. */
export async function getSupplements(schoolId: string, cycle = SUPPLEMENT_CYCLE) {
  const [row] = await db
    .select()
    .from(schoolSupplements)
    .where(and(eq(schoolSupplements.schoolId, schoolId), eq(schoolSupplements.cycle, cycle)))
    .limit(1);
  return row ?? null;
}

/** One prompt by school slug and order, for pre-filling a new essay. */
export async function getSupplementPrompt(slug: string, order: number) {
  const [row] = await db
    .select({ schoolId: school.id, schoolName: school.name, sourceUrl: schoolSupplements.sourceUrl, prompts: schoolSupplements.prompts, status: schoolSupplements.status })
    .from(schoolSupplements)
    .innerJoin(school, eq(school.id, schoolSupplements.schoolId))
    .where(and(eq(school.slug, slug), eq(school.published, true), eq(schoolSupplements.cycle, SUPPLEMENT_CYCLE)))
    .limit(1);
  if (!row || row.status !== "confirmed") return null;
  const prompt = row.prompts.find((p) => p.order === order);
  return prompt ? { schoolId: row.schoolId, schoolName: row.schoolName, sourceUrl: row.sourceUrl, prompt } : null;
}

/** Search the published directory with catalog coverage, without loading admissions datasets. */
export async function searchEssaySchools(query: string, page: number) {
  const rows = await db.select({ id: school.id, name: school.name, nameZh: school.nameZh, slug: school.slug,
    country: school.country, status: schoolSupplements.status, prompts: schoolSupplements.prompts })
    .from(school)
    .leftJoin(schoolSupplements, and(eq(school.id, schoolSupplements.schoolId), eq(schoolSupplements.cycle, SUPPLEMENT_CYCLE)))
    .where(eq(school.published, true)).orderBy(asc(school.name));
  const q = query.trim().toLowerCase();
  const matches = rows.filter((s) => !q || [s.name, s.nameZh, s.slug].some((value) => value?.toLowerCase().includes(q)));
  matches.sort((a, b) => Number(b.status === "confirmed") - Number(a.status === "confirmed"));
  const pageSize = 24;
  const pages = Math.max(1, Math.ceil(matches.length / pageSize));
  const currentPage = Math.min(Math.max(1, page), pages);
  return {
    results: matches.slice((currentPage - 1) * pageSize, currentPage * pageSize).map(({ prompts, ...s }) => ({ ...s, count: prompts?.length ?? 0 })),
    total: matches.length, page: currentPage, pages,
  };
}
