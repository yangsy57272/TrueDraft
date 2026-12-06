import "server-only";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { MAX_RECOMMENDERS, RECOMMENDER_ROLES, RECOMMENDER_STATUSES, recommenderSchema, type Recommender } from "@/lib/planning";
import { ApiError } from "../errors";
import { listEntries } from "./college-list";
import { getProfile, saveProfile } from "./profile";

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable();
export const recommenderInputSchema = z.object({
  name: z.string().trim().min(1).max(80),
  role: z.enum(RECOMMENDER_ROLES).optional(),
  subject: z.string().trim().max(80).optional(),
  entryIds: z.array(z.string().min(1).max(40)).max(40).optional(),
  status: z.enum(RECOMMENDER_STATUSES).optional(),
  askedOn: date.optional(),
  materialsSentOn: date.optional(),
  thankedOn: date.optional(),
  notes: z.string().trim().max(1000).optional(),
}).strict();
export const recommenderPatchSchema = recommenderInputSchema.partial().extend({ id: z.string().min(1).max(40) }).strict();

/** Keep only links to the student's own college-list entries. */
async function ownedEntryIds(userId: string, ids: string[] | undefined) {
  if (!ids) return undefined;
  const owned = new Set((await listEntries(userId)).map((e) => e.id));
  return [...new Set(ids)].filter((id) => owned.has(id));
}

export async function listRecommenders(userId: string) {
  return (await getProfile(userId)).recommenders;
}

export async function addRecommender(userId: string, input: z.infer<typeof recommenderInputSchema>) {
  const profile = await getProfile(userId);
  if (profile.recommenders.length >= MAX_RECOMMENDERS) throw new ApiError(409, "list_full");
  const entry: Recommender = recommenderSchema.parse({ ...input, id: randomUUID(), entryIds: (await ownedEntryIds(userId, input.entryIds)) ?? [] });
  profile.recommenders.push(entry);
  return (await saveProfile(userId, profile)).recommenders;
}

export async function updateRecommender(userId: string, patch: z.infer<typeof recommenderPatchSchema>) {
  const profile = await getProfile(userId);
  const i = profile.recommenders.findIndex((r) => r.id === patch.id);
  if (i < 0) throw new ApiError(404, "not_found");
  const entryIds = await ownedEntryIds(userId, patch.entryIds);
  const next = { ...profile.recommenders[i], ...patch, ...(entryIds ? { entryIds } : {}) };
  profile.recommenders[i] = recommenderSchema.parse(next);
  return (await saveProfile(userId, profile)).recommenders;
}

export async function removeRecommender(userId: string, id: string) {
  const profile = await getProfile(userId);
  const before = profile.recommenders.length;
  profile.recommenders = profile.recommenders.filter((r) => r.id !== id);
  if (profile.recommenders.length === before) throw new ApiError(404, "not_found");
  return (await saveProfile(userId, profile)).recommenders;
}
