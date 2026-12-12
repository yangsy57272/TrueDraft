import "server-only";
import { ApiError } from "../errors";
import { OpenAiCompatibleProvider } from "./openai-compatible";
import { AnthropicProvider } from "./anthropic";
import { AiProviderError } from "./provider";
import { type AiConnection } from "./connection-settings";

export async function testAiConnection(c: AiConnection, action: "models" | "test") {
  if (c.provider === "none") throw new ApiError(400, "ai_provider_required");
  try {
    if (action === "models") {
      const headers: Record<string, string> = c.provider === "anthropic"
        ? { "x-api-key": c.apiKey, "anthropic-version": "2023-06-01" }
        : c.apiKey ? { Authorization: `Bearer ${c.apiKey}` } : {};
      const response = await fetch(`${c.baseUrl}${c.provider === "anthropic" ? "/v1" : ""}/models`, {
        headers, signal: AbortSignal.timeout(15_000), redirect: "error", cache: "no-store",
      });
      if (!response.ok) {
        await response.body?.cancel();
        if (response.status === 401 || response.status === 403) throw new ApiError(400, "ai_key_rejected");
        if (response.status === 429) throw new ApiError(429, "ai_test_rate_limited");
        throw new ApiError(400, "ai_models_unavailable");
      }
      const text = await response.text();
      if (text.length > 1_000_000) throw new ApiError(400, "ai_models_unavailable");
      let data: { data?: { id?: unknown }[] } | null;
      try { data = JSON.parse(text); } catch { throw new ApiError(400, "ai_models_unavailable"); }
      const models = Array.isArray(data?.data) ? [...new Set(data.data.flatMap(m => typeof m?.id === "string" && m.id.length <= 200 && (!c.apiKey || !m.id.includes(c.apiKey)) ? [m.id] : []))].slice(0, 300).sort() : [];
      if (!models.length) throw new ApiError(400, "ai_models_unavailable");
      return { models };
    }
    const provider = c.provider === "anthropic" ? new AnthropicProvider(undefined, c) : new OpenAiCompatibleProvider(c);
    const response = await provider.generate({
      system: "Connection test. Return only the JSON object {\"ok\":true}.", user: "Test connection. No personal data.",
      schemaName: "connection_test", jsonSchema: { type: "object", properties: { ok: { type: "boolean" } }, required: ["ok"], additionalProperties: false },
      maxOutputTokens: 128, signal: AbortSignal.timeout(60_000),
    });
    if (!response.json || typeof response.json !== "object" || (response.json as { ok?: unknown }).ok !== true) throw new ApiError(400, "ai_format_unsupported");
    return { connected: true, model: c.model };
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error instanceof AiProviderError) {
      const codes: Partial<Record<typeof error.code, string>> = { auth: "ai_key_rejected", bad_request: "ai_request_unsupported", not_found: "ai_model_or_endpoint_not_found", malformed: "ai_format_unsupported", truncated: "ai_format_unsupported", timeout: "ai_test_timeout", rate_limited: "ai_test_rate_limited" };
      throw new ApiError(400, codes[error.code] ?? "ai_connection_failed");
    }
    throw new ApiError(400, error instanceof Error && error.name === "TimeoutError" ? "ai_test_timeout" : "ai_connection_failed");
  }
}
