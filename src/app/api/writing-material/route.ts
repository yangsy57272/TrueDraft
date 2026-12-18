import { apiRoute, parseJson, requireApiUser, jsonResponse, ApiError } from "@/server/http";
import { materialBatchSchema } from "@/lib/writing-material";
import { addWritingMaterials, listWritingMaterials } from "@/server/services/writing-material";
import { consumeRateLimit } from "@/server/rate-limit";
import { limits } from "@/config/deployment";

export const GET = apiRoute("writing_material.list", async request => {
  const user = await requireApiUser(request);
  const query = new URL(request.url).searchParams.get("q")?.toLowerCase().slice(0,160) ?? "";
  const items = (await listWritingMaterials(user.id)).filter(item => !query || `${item.title} ${item.body} ${item.tags.join(" ")}`.toLowerCase().includes(query));
  return jsonResponse({ items: items.map(({ body, ...item }) => ({ ...item, excerpt: body.slice(0,240) })) });
});
export const POST = apiRoute("writing_material.add", async request => {
  const user = await requireApiUser(request);
  if (!(await consumeRateLimit(`write:${user.id}`,limits.writesPerMinute,60)).allowed) throw new ApiError(429,"rate_limited");
  const { items } = await parseJson(request, materialBatchSchema);
  return jsonResponse(await addWritingMaterials(user.id,items),201);
});
