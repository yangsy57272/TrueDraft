import "server-only";
import { and, desc, eq, sql } from "drizzle-orm";
import { createHmac } from "node:crypto";
import { db } from "@/db";
import { writingMaterial } from "@/db/schema";
import { type MaterialInput, type MaterialView } from "@/lib/writing-material";
import { decryptJson, encryptJson } from "../crypto";
import { ApiError } from "../errors";

const MAX_ITEMS = 600;
const contentOf = (input: MaterialInput) => ({ title: input.title, body: input.body, tags: input.tags });
function view(row: typeof writingMaterial.$inferSelect): MaterialView {
  return { ...decryptJson<ReturnType<typeof contentOf>>(row.encryptedContent, "writing_material"), id: row.id, kind: row.kind as MaterialInput["kind"], retrievalAllowed: row.retrievalAllowed, createdAt: row.createdAt.toISOString(), updatedAt: row.updatedAt.toISOString() };
}
function fingerprint(userId: string, input: MaterialInput) {
  return input.kind === "reference" ? createHmac("sha256", process.env.BETTER_AUTH_SECRET!).update(userId).update("\0").update(input.title).update("\0").update(input.body).digest("hex") : null;
}
export async function countWritingMaterials(userId: string) {
  const [row] = await db.select({ count: sql<number>`count(*)` }).from(writingMaterial).where(eq(writingMaterial.userId, userId));
  return row?.count ?? 0;
}
export async function listWritingMaterials(userId: string) {
  const rows = await db.select().from(writingMaterial).where(eq(writingMaterial.userId, userId)).orderBy(desc(writingMaterial.updatedAt));
  return rows.map(view);
}
export async function getWritingMaterial(userId: string, id: string) {
  const [row] = await db.select().from(writingMaterial).where(and(eq(writingMaterial.userId, userId), eq(writingMaterial.id,id))).limit(1);
  if (!row) throw new ApiError(404,"not_found");
  return view(row);
}
export async function addWritingMaterials(userId: string, inputs: MaterialInput[]) {
  return db.transaction(tx => {
    const { count } = tx.select({count: sql<number>`count(*)`}).from(writingMaterial).where(eq(writingMaterial.userId,userId)).get()!;
    const newIds: string[] = [];
    let skipped = 0;
    for (const input of inputs) {
      const key = fingerprint(userId,input);
      if (key && tx.select({id: writingMaterial.id}).from(writingMaterial).where(and(eq(writingMaterial.userId,userId),eq(writingMaterial.fingerprint,key))).get()) { skipped++; continue; }
      if (count + newIds.length >= MAX_ITEMS) throw new ApiError(409, "writing_library_full");
      const row = tx.insert(writingMaterial).values({ userId, kind: input.kind, encryptedContent: encryptJson(contentOf(input), "writing_material"), retrievalAllowed: input.kind === "reference" && input.retrievalAllowed, fingerprint: key }).returning({id: writingMaterial.id}).get();
      newIds.push(row.id);
    }
    return { ids: newIds, skipped };
  });
}
export async function updateWritingMaterial(userId: string, id: string, input: MaterialInput) {
  const previous = await getWritingMaterial(userId,id);
  if (previous.kind !== input.kind) throw new ApiError(400,"validation_failed");
  // Retain a stable import fingerprint for reference records. Editing a reference remains a private action.
  await db.update(writingMaterial).set({encryptedContent: encryptJson(contentOf(input),"writing_material"), retrievalAllowed: input.kind === "reference" && input.retrievalAllowed}).where(and(eq(writingMaterial.userId,userId),eq(writingMaterial.id,id)));
  return getWritingMaterial(userId,id);
}
export async function removeWritingMaterial(userId: string, id: string) {
  const removed = await db.delete(writingMaterial).where(and(eq(writingMaterial.userId,userId),eq(writingMaterial.id,id))).returning({id:writingMaterial.id});
  if (!removed.length) throw new ApiError(404,"not_found");
}

/** Deterministic, local matching of explicitly enabled references. No indexing service is contacted. */
export async function privateReferencePassages(userId: string, query: string) {
  const tokens = [...new Set(query.toLowerCase().match(/[a-z]{4,}|[\p{Script=Han}]{2}/gu) ?? [])];
  const stop = new Set(["what","which","with","your","have","that","from","about","essay","describe","would","could","will","this","their","they","student","application"]);
  const terms = tokens.filter(token=>!stop.has(token)).slice(0,30);
  if (!terms.length) return [];
  const rows = await db.select().from(writingMaterial).where(and(eq(writingMaterial.userId,userId),eq(writingMaterial.kind,"reference"),eq(writingMaterial.retrievalAllowed,true)));
  const candidates = rows.flatMap(row => {
    const material = view(row);
    const parts = material.body.split(/\n{2,}/).flatMap(p => p.match(/[\s\S]{1,850}/g) ?? []);
    return parts.map(part => ({ part, score: terms.reduce((n,term)=>n + Number(part.toLowerCase().includes(term))*2 + Number(`${material.title} ${material.tags.join(" ")}`.toLowerCase().includes(term)),0) })).filter(x=>x.score>0);
  });
  return candidates.sort((a,b)=>b.score-a.score).slice(0,3).map(x=>x.part);
}
