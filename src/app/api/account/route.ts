import { aiSettingsEditable, getAiConnection, resolveConnection, saveResolvedConnection } from "@/server/ai/connection-settings";
import { cookies } from "next/headers";
import { sessionCookiePrefix } from "@/config/edition";
import { apiRoute, jsonResponse, parseJson, requireApiUser } from "@/server/http";
import { deleteAccount } from "@/server/services/account";
import { deleteAccountSchema } from "@/server/validation";
import { track } from "@/server/analytics";

export const DELETE = apiRoute("account.delete", async (request) => {
  const user = await requireApiUser(request);
  await parseJson(request, deleteAccountSchema);
  if (aiSettingsEditable() && user.email.toLowerCase() === process.env.TRUEDRAFT_DESKTOP_EMAIL?.toLowerCase()) {
    const previous = getAiConnection();
    saveResolvedConnection(resolveConnection({ provider: "none", baseUrl: "", model: "", noKey: false }), previous.revision);
  }
  await deleteAccount(user.id);
  track("account_deleted");
  // Sessions were removed by cascade; also clear the browser cookies.
  const jar = await cookies();
  for (const c of jar.getAll()) if (c.name.includes(`${sessionCookiePrefix()}.session`) || c.name.includes(`${sessionCookiePrefix()}-session`)) jar.delete(c.name);
  return jsonResponse({ ok: true });
});
