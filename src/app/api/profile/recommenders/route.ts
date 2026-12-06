import { z } from "zod";
import { limits } from "@/config/deployment";
import { ApiError, apiRoute, jsonResponse, parseJson, requireApiUser } from "@/server/http";
import { consumeRateLimit } from "@/server/rate-limit";
import { addRecommender, listRecommenders, recommenderInputSchema, recommenderPatchSchema, removeRecommender, updateRecommender } from "@/server/services/recommenders";

export const GET = apiRoute("profile.recommenders.list", async (request) => {
  const user = await requireApiUser(request);
  return jsonResponse({ recommenders: await listRecommenders(user.id) });
});

async function writer(request: Request) {
  const user = await requireApiUser(request);
  const limit = await consumeRateLimit(`write:${user.id}`, limits.writesPerMinute, 60);
  if (!limit.allowed) throw new ApiError(429, "rate_limited");
  return user;
}

export const POST = apiRoute("profile.recommenders.add", async (request) => {
  const user = await writer(request);
  const input = await parseJson(request, recommenderInputSchema);
  return jsonResponse({ recommenders: await addRecommender(user.id, input) }, 201);
});

export const PATCH = apiRoute("profile.recommenders.update", async (request) => {
  const user = await writer(request);
  const patch = await parseJson(request, recommenderPatchSchema);
  return jsonResponse({ recommenders: await updateRecommender(user.id, patch) });
});

export const DELETE = apiRoute("profile.recommenders.remove", async (request) => {
  const user = await writer(request);
  const { id } = await parseJson(request, z.object({ id: z.string().min(1).max(40) }));
  return jsonResponse({ recommenders: await removeRecommender(user.id, id) });
});
