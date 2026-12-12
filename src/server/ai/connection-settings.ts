import "server-only";
import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { isDesktopMode } from "@/config/production-guard";
import {
  AI_PRESETS, AI_SERVICE_PRESETS, inferAiPreset, parseAiAddress,
  type AiConnectionChange, type AiConnectionSummary, type AiServicePreset, type ConnectionProvider,
} from "@/lib/ai-connection";
import { decryptJson, encryptJson } from "../crypto";
import { ApiError } from "../errors";

export type AiConnection = {
  provider: ConnectionProvider | "mock"; baseUrl: string; model: string; apiKey: string;
  noKey: boolean; revision?: string; loadError?: boolean;
  preset?: AiServicePreset; verified?: boolean;
  change?: AiConnectionChange; previousRevision?: string;
};
export const connectionInput = z.object({
  provider: z.enum(["none", "openai-compatible", "anthropic"]),
  baseUrl: z.string().trim().max(500).default(""),
  model: z.string().trim().max(200).default(""),
  apiKey: z.string().trim().max(4096).optional(),
  noKey: z.boolean().default(false),
  preset: z.enum(AI_SERVICE_PRESETS).optional(),
});
export type ConnectionInput = z.infer<typeof connectionInput>;
const storedSchema = connectionInput.extend({
  apiKey: z.string(),
  revision: z.string().uuid(),
  verified: z.boolean().optional(),
  change: z.enum(["service", "model", "credentials"]).optional(),
  previousRevision: z.string().uuid().optional(),
});

export function aiSettingsEditable() {
  return isDesktopMode() && Boolean(process.env.TRUEDRAFT_AI_SETTINGS_PATH && process.env.TRUEDRAFT_DESKTOP_EMAIL);
}
function readSaved(): AiConnection | null {
  if (!aiSettingsEditable()) return null;
  const file = process.env.TRUEDRAFT_AI_SETTINGS_PATH!;
  if (!fs.existsSync(file)) return null;
  try {
    return storedSchema.parse(decryptJson(fs.readFileSync(file, "utf8"), "ai_configuration"));
  } catch {
    // Do not silently fall back to a different provider when a saved file cannot be read.
    return { provider: "none", baseUrl: "", model: "", apiKey: "", noKey: false, revision: "unreadable", loadError: true };
  }
}
export function getAiConnection(): AiConnection {
  const saved = readSaved();
  if (saved) return saved;
  const provider = ["anthropic", "openai-compatible", "mock"].includes(process.env.AI_PROVIDER ?? "") ? process.env.AI_PROVIDER as AiConnection["provider"] : "none";
  const apiKey = (provider === "anthropic" ? process.env.ANTHROPIC_API_KEY : process.env.AI_API_KEY) ?? "";
  return { provider, baseUrl: (provider === "anthropic" ? process.env.ANTHROPIC_BASE_URL || "https://api.anthropic.com" : process.env.AI_BASE_URL || "").replace(/\/$/, ""),
    model: process.env.AI_MODEL || (provider === "anthropic" ? "claude-opus-5-5" : ""), apiKey, noKey: !apiKey };
}
export function connectionOrigin() {
  try { return new URL(getAiConnection().baseUrl).origin; } catch { return "configured service"; }
}
export function connectionSummary(): AiConnectionSummary {
  const c = getAiConnection();
  let publicUrl = "";
  try {
    const url = new URL(c.baseUrl); url.username = ""; url.password = ""; url.search = ""; url.hash = "";
    publicUrl = url.toString().replace(/\/$/, "");
  } catch { /* A broken legacy URL can be replaced in settings. */ }
  return { editable: aiSettingsEditable(), provider: c.provider === "mock" ? "none" : c.provider,
    preset: c.preset ?? inferAiPreset(c.provider === "mock" ? "none" : c.provider, publicUrl),
    baseUrl: publicUrl, model: c.model, hasKey: Boolean(c.apiKey), noKey: c.noKey, verified: Boolean(c.verified),
    source: c.revision ? "saved" : "environment", loadError: Boolean(c.loadError) };
}
export function normalizeAiUrl(value: string, provider: ConnectionProvider) {
  const parsed = parseAiAddress(value, provider);
  if (parsed.code) throw new ApiError(400, parsed.code);
  return parsed.url;
}

export function resolveConnection(input: ConnectionInput, requireModel = true, previous = getAiConnection()): AiConnection {
  if (input.provider === "none") return { provider: "none", baseUrl: "", model: "", apiKey: "", noKey: false };
  const baseUrl = normalizeAiUrl(input.baseUrl, input.provider);
  const sameDestination = previous.provider === input.provider && previous.baseUrl === baseUrl;
  const apiKey = input.noKey && input.provider === "openai-compatible" ? "" : input.apiKey || (sameDestination ? previous.apiKey : "");
  if (/\s/.test(apiKey)) throw new ApiError(400, "ai_key_invalid");
  if (!apiKey && (input.provider === "anthropic" || !input.noKey)) throw new ApiError(400, "ai_key_required");
  if (requireModel && !input.model) throw new ApiError(400, "ai_model_required");
  const preset = input.preset && AI_PRESETS[input.preset].provider === input.provider ? input.preset : undefined;
  return { provider: input.provider, baseUrl, model: input.model, apiKey, noKey: !apiKey, preset };
}

export function saveResolvedConnection(resolved: AiConnection, expectedRevision: string | undefined) {
  if (!aiSettingsEditable()) throw new ApiError(403, "forbidden");
  const previous = getAiConnection();
  if (previous.revision !== expectedRevision) throw new ApiError(409, "ai_settings_changed");
  const sameService = previous.provider === resolved.provider && previous.baseUrl === resolved.baseUrl;
  const sameModel = previous.model === resolved.model;
  const sameKey = previous.apiKey === resolved.apiKey && previous.noKey === resolved.noKey;
  const unchanged = sameService && sameModel && sameKey && previous.revision && !previous.loadError;
  const connection: AiConnection = unchanged
    ? { ...resolved, revision: previous.revision, change: previous.change, previousRevision: previous.previousRevision }
    : { ...resolved, revision: randomUUID(),
        change: !sameService ? "service" : !sameModel ? "model" : "credentials",
        previousRevision: previous.loadError ? undefined : previous.revision };
  if (unchanged && previous.preset === resolved.preset && previous.verified === resolved.verified) return connectionSummary();
  const file = process.env.TRUEDRAFT_AI_SETTINGS_PATH!;
  const staging = `${file}.${randomUUID()}.tmp`;
  try {
    fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
    fs.writeFileSync(staging, encryptJson(connection, "ai_configuration"), { mode: 0o600, flag: "wx" });
    fs.renameSync(staging, file);
  } finally { if (fs.existsSync(staging)) fs.unlinkSync(staging); }
  return connectionSummary();
}
