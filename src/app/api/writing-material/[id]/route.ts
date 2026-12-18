import { apiRoute, assertUuid, parseJson, requireApiUser, jsonResponse } from "@/server/http";
import { materialInputSchema } from "@/lib/writing-material";
import { getWritingMaterial, updateWritingMaterial, removeWritingMaterial } from "@/server/services/writing-material";

type Ctx = { params: Promise<{id:string}> };
export const GET = apiRoute<Ctx>("writing_material.get", async (request,{params}) => {
  const user = await requireApiUser(request);
  return jsonResponse({item:await getWritingMaterial(user.id,assertUuid((await params).id))});
});
export const PUT = apiRoute<Ctx>("writing_material.update", async (request,{params}) => {
  const user = await requireApiUser(request);
  return jsonResponse({item:await updateWritingMaterial(user.id,assertUuid((await params).id),await parseJson(request,materialInputSchema))});
});
export const DELETE = apiRoute<Ctx>("writing_material.delete", async (request,{params}) => {
  const user = await requireApiUser(request);
  await removeWritingMaterial(user.id,assertUuid((await params).id));
  return jsonResponse({ok:true});
});
