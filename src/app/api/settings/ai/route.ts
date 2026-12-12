import { ApiError, apiRoute, jsonResponse, parseJson } from "@/server/http";
import { consumeRateLimit } from "@/server/rate-limit";
import { connectionInput, connectionSummary, getAiConnection, resolveConnection, saveResolvedConnection } from "@/server/ai/connection-settings";
import { requireAiSettingsOwner } from "@/server/ai/connection-auth";
import { testAiConnection } from "@/server/ai/connection-test";

export const maxDuration = 90;

export const GET = apiRoute("settings.ai.read", async request => {
  await requireAiSettingsOwner(request);
  return jsonResponse({ connection: connectionSummary() });
});

export const PUT = apiRoute("settings.ai.save", async request => {
  const owner = await requireAiSettingsOwner(request);
  const input = await parseJson(request, connectionInput);
  const previous = getAiConnection();
  const candidate = resolveConnection(input, true, previous);

  if (candidate.provider !== "none") {
    if (!(await consumeRateLimit(`ai:connection:${owner.id}`, 12, 60)).allowed) throw new ApiError(429, "rate_limited");
    await testAiConnection(candidate, "test");
    // The profile may have been removed or signed out while the provider was responding.
    await requireAiSettingsOwner(request);
    candidate.verified = true;
  }

  return jsonResponse({ connection: saveResolvedConnection(candidate, previous.revision) });
});
