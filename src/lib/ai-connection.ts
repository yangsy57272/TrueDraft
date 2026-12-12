/** Public connection types only. Never pass credentials to a client component. */
export type ConnectionProvider = "none" | "openai-compatible" | "anthropic";
export const AI_SETTINGS_HREF = "/settings#ai-connection";

export const AI_PRESETS = {
  openai: { provider: "openai-compatible", baseUrl: "https://api.openai.com/v1" },
  anthropic: { provider: "anthropic", baseUrl: "https://api.anthropic.com" },
  local: { provider: "openai-compatible", baseUrl: "http://127.0.0.1:8088/v1" },
  custom: { provider: "openai-compatible", baseUrl: "" },
} as const;

export const AI_SERVICE_PRESETS = ["openai", "anthropic", "local", "custom"] as const;
export type AiServicePreset = (typeof AI_SERVICE_PRESETS)[number];
export type AiPreset = AiServicePreset | "none";
export type AiConnectionChange = "service" | "model" | "credentials";

export type AiConnectionSummary = {
  editable: boolean;
  provider: ConnectionProvider;
  preset: AiPreset;
  baseUrl: string;
  model: string;
  hasKey: boolean;
  noKey: boolean;
  source: "saved" | "environment";
  loadError: boolean;
  verified: boolean;
};

function isLocalAiHostname(hostname: string) {
  return /^(localhost|127\.\d+\.\d+\.\d+|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+|\[::1\])$/i.test(hostname) || hostname.toLowerCase().endsWith(".local");
}

export function inferAiPreset(provider: ConnectionProvider, address: string): AiPreset {
  if (provider === "none") return "none";
  if (provider === "anthropic") return "anthropic";
  try {
    const url = new URL(address);
    if (url.origin === "https://api.openai.com") return "openai";
    if (isLocalAiHostname(url.hostname)) return "local";
  } catch { /* An incomplete address is editable under custom settings. */ }
  return "custom";
}

/** Both the form and the server use the same destination when checking key reuse. */
export function parseAiAddress(value: string, provider: ConnectionProvider):
  { url: string; code?: never } | { code: "ai_url_invalid" | "ai_https_required"; url?: never } {
  value = value.trim();
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(value)) {
    const local = /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/i.test(value) || /^[^/]+\.local(?::|\/|$)/i.test(value);
    value = `${local ? "http" : "https"}://${value}`;
  }
  let url: URL;
  try { url = new URL(value); } catch { return { code: "ai_url_invalid" }; }
  if (!["https:", "http:"].includes(url.protocol) || url.username || url.password || url.search) return { code: "ai_url_invalid" };
  if (url.protocol === "http:" && !isLocalAiHostname(url.hostname)) return { code: "ai_https_required" };
  url.hash = "";
  let pathname = url.pathname.replace(/\/+$/, "");
  if (provider === "openai-compatible") {
    pathname = pathname.replace(/\/chat\/completions$/, "").replace(/\/models$/, "") || "/v1";
  } else {
    pathname = pathname.replace(/\/v1(?:\/messages)?$/, "");
  }
  url.pathname = pathname;
  return { url: url.toString().replace(/\/$/, "") };
}
