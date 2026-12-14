"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { ConfirmDialog } from "@/components/ui/Dialog";
import { useI18n } from "@/i18n/client";
import { AI_PRESETS, parseAiAddress, type AiConnectionSummary, type AiPreset } from "@/lib/ai-connection";
import { apiFetch } from "@/lib/api-client";

const apiPortals = [
  { name: "OpenAI (GPT)", keys: "https://platform.openai.com/api-keys", billing: "https://platform.openai.com/account/billing/overview" },
  { name: "Claude", keys: "https://platform.claude.com/keys/api-keys", billing: "https://platform.claude.com/spending/billing" },
  { name: "Gemini", keys: "https://aistudio.google.com/api-keys", billing: "https://aistudio.google.com/projects" },
] as const;
const guideRoot = "https://github.com/yangsy57272/TrueDraft/blob/main/docs";

const recommendedModels = {
  openai: ["gpt-4o-mini", "gpt-4o-mini-2024-07-18"],
  anthropic: ["claude-sonnet-4-6", "claude-sonnet-5"],
} as const;

export function AiConnectionSettings({ initial }: { initial?: AiConnectionSummary }) {
  const { locale, t } = useI18n();
  const zh = locale === "zh-CN";
  const uid = useId();
  const router = useRouter();
  const [saved, setSaved] = useState(initial);
  const [preset, setPreset] = useState<AiPreset>(initial?.preset ?? "none");
  const [baseUrl, setBaseUrl] = useState(initial?.baseUrl ?? "");
  const [model, setModel] = useState(initial?.model ?? "");
  const [typedKey, setTypedKey] = useState<{ destination: string; value: string }>();
  const [noKey, setNoKey] = useState(initial?.noKey ?? false);
  const [models, setModels] = useState<string[]>([]);
  const [manual, setManual] = useState(Boolean(initial?.model));
  const [busy, setBusy] = useState<"models" | "save" | null>(null);
  const [message, setMessage] = useState<{ error: boolean; text: string } | null>(null);
  const [confirmOff, setConfirmOff] = useState(false);

  const provider = preset === "none" ? "none" : AI_PRESETS[preset].provider;
  const address = parseAiAddress(baseUrl, provider).url;
  const destination = `${provider}:${address ?? baseUrl.trim()}`;
  const hasSavedKey = Boolean(saved?.hasKey && saved.provider === provider && saved.baseUrl === address);
  const apiKey = typedKey?.destination === destination ? typedKey.value : "";
  const official = (preset === "openai" || preset === "anthropic") && address === AI_PRESETS[preset].baseUrl ? preset : null;
  const candidates: readonly string[] = official ? recommendedModels[official] : [];
  const serviceLabels = {
    none: zh ? "暂不使用 AI" : "AI off",
    openai: "OpenAI API",
    anthropic: "Claude API",
    local: zh ? "本机或局域网 AI" : "Local or LAN AI",
    custom: zh ? "其他兼容接口" : "Other compatible service",
  };

  function resetForm(connection?: AiConnectionSummary) {
    setPreset(connection?.preset ?? "none");
    setBaseUrl(connection?.baseUrl ?? "");
    setModel(connection?.model ?? "");
    setNoKey(connection?.noKey ?? false);
    setManual(Boolean(connection?.model));
    setModels([]);
    setTypedKey(undefined);
  }

  function choose(next: AiPreset) {
    if (next === saved?.preset) {
      resetForm(saved);
    } else {
      setPreset(next);
      setBaseUrl(next === "none" ? "" : AI_PRESETS[next].baseUrl);
      setModel("");
      setModels([]);
      setNoKey(next === "local");
      setManual(false);
      setTypedKey(undefined);
    }
    setMessage(null);
  }

  function updateAddress(next: string) {
    setBaseUrl(next);
    if (parseAiAddress(next, provider).url !== address) {
      setModels([]);
      setModel("");
    }
    setMessage(null);
  }

  const input = {
    provider, baseUrl, preset: preset === "none" ? undefined : preset,
    noKey: provider === "openai-compatible" && noKey,
    ...(apiKey && !(provider === "openai-compatible" && noKey) ? { apiKey } : {}),
  };

  async function loadModels() {
    const res = await apiFetch<{ models: string[] }>("/api/settings/ai/test", { method: "POST", body: { ...input, action: "models" } });
    if (!res.ok) {
      setMessage({ error: true, text: t(`errors.${res.code}` as never) });
      setManual(true);
      return "";
    }
    const list = res.data.models;
    const selected = model.trim() || candidates.find(id => list.includes(id)) || (list.length === 1 ? list[0] : "");
    setModels(list);
    setModel(selected);
    setManual(Boolean(selected && !list.includes(selected)));
    setMessage({ error: false, text: selected
      ? (zh ? "已选好模型，可以测试并保存。" : "Model selected. You can test and save now.")
      : (zh ? "请选择一个模型，再测试并保存。" : "Choose a model, then test and save.") });
    return selected;
  }

  async function save() {
    setBusy("save");
    setMessage(null);
    try {
      if (provider !== "none" && models.length && !model.trim()) {
        setMessage({ error: true, text: t("errors.ai_model_required") });
        return;
      }
      const selected = model.trim() || (provider !== "none" ? await loadModels() : "");
      if (provider !== "none" && !selected) return;
      setMessage(null);
      const res = await apiFetch<{ connection: AiConnectionSummary }>("/api/settings/ai", { method: "PUT", body: { ...input, model: selected } });
      if (!res.ok) {
        setMessage({ error: true, text: t(`errors.${res.code}` as never) });
        return;
      }
      setSaved(res.data.connection);
      resetForm(res.data.connection);
      setMessage({ error: false, text: provider === "none"
        ? (zh ? "已关闭 AI。" : "AI is off.")
        : (zh ? "连接测试通过，设置已保存。" : "Connection tested and saved.") });
      router.refresh();
    } finally {
      setBusy(null);
    }
  }

  return (
    <section id="ai-connection" className="card mt-6 scroll-mt-6 p-6" aria-labelledby={`${uid}-title`}>
      <h2 id={`${uid}-title`} className="text-xl font-semibold">{zh ? "AI 连接设置" : "AI connection settings"}</h2>
      {!initial?.editable ? (
        <p className="mt-2 text-sm text-ink-soft">{zh ? "此网页的 AI 由管理员配置。下载桌面版后可连接自己的 AI 服务。" : "AI for this site is managed by its operator. Use the desktop app to connect your own AI service."}</p>
      ) : <>
        <div className="mt-3 space-y-2 text-sm">
          <a href={`${guideRoot}/AI_CONNECTION${zh ? ".zh-CN" : ""}.md`} target="_blank" rel="noreferrer">
            {zh ? "AI API 配置指南" : "AI API setup guide"}
          </a>
          <ul className="space-y-1" aria-label={zh ? "服务商的 API 密钥与计费入口" : "Provider API keys and billing"}>
            {apiPortals.map(({ name, keys, billing }) => (
              <li key={name} className="flex flex-wrap gap-x-3 gap-y-1">
                <span className="font-medium">{name}</span>
                <a href={keys} target="_blank" rel="noreferrer" aria-label={`${name} ${zh ? "创建 API Key" : "API keys"}`}>
                  {zh ? "创建 API Key" : "API keys"}
                </a>
                <a href={billing} target="_blank" rel="noreferrer" aria-label={`${name} ${zh ? "API 计费" : "API billing"}`}>
                  {zh ? "API 计费" : "API billing"}
                </a>
              </li>
            ))}
          </ul>
        </div>
        {saved?.loadError ? <p role="alert" className="notice notice-warn mt-3">{zh ? "之前保存的连接无法读取，请重新配置。" : "The saved connection could not be read. Set up your connection again."}</p> : null}
        {saved && saved.provider !== "none" ? (
          <div className="notice notice-info mt-3 break-words text-sm">
            <p className="font-semibold">{zh ? "当前连接" : "Current connection"} · {serviceLabels[saved.preset]} · {saved.model}</p>
            <p>{saved.hasKey ? (zh ? "密钥已保存，重开后会继续使用。" : "API key saved. TrueDraft will reuse it after reopening.")
              : (zh ? "此连接使用无密钥模式。" : "This connection uses no API key.")}</p>
            {!saved.verified ? <p>{zh ? "这是已有配置。可以测试一次来确认它当前可用。" : "This is an existing connection. Test it to confirm it still works."}</p> : null}
          </div>
        ) : null}
        <form className="mt-4 space-y-4" onSubmit={event => {
          event.preventDefault();
          if (provider === "none" && saved?.hasKey) setConfirmOff(true);
          else void save();
        }}>
          <div>
            <label htmlFor={`${uid}-service`} className="field-label">{zh ? "AI 服务" : "AI service"}</label>
            <select id={`${uid}-service`} className="input" value={preset} disabled={!!busy} onChange={event => choose(event.target.value as AiPreset)}>
              {Object.entries(serviceLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </div>
          {provider !== "none" ? <>
            <div>
              <label htmlFor={`${uid}-url`} className="field-label">{zh ? "服务地址" : "Service address"}</label>
              <input id={`${uid}-url`} className="input w-full" type="text" inputMode="url" required maxLength={500} value={baseUrl} disabled={!!busy}
                onChange={event => updateAddress(event.target.value)} placeholder="https://example.com/v1" />
              <p className="field-help">{zh ? "换到新的服务地址时，请填写属于该地址的密钥。" : "When changing the service address, enter a key for the new address."}</p>
            </div>
            <div>
              <label htmlFor={`${uid}-key`} className="field-label">{zh ? "API Key（密钥）" : "API key"}</label>
              <input id={`${uid}-key`} className="input w-full" type="password" autoComplete="new-password" maxLength={4096}
                disabled={!!busy || input.noKey} value={apiKey} aria-describedby={`${uid}-key-help`}
                onChange={event => { setTypedKey({ destination, value: event.target.value }); setMessage(null); }} />
              <p id={`${uid}-key-help`} className="field-help">
                {hasSavedKey && !input.noKey
                  ? (zh ? "密钥已保存。只换模型时可以留空。" : "API key saved. Leave this blank when changing only the model.")
                  : (zh ? "请填写所选服务商签发的 API Key。" : "Enter the API key issued by your selected provider.")}
              </p>
              {provider === "openai-compatible" ? <label className="mt-2 flex items-center gap-2 text-sm">
                <input type="checkbox" checked={noKey} disabled={!!busy} onChange={event => { setNoKey(event.target.checked); setModels([]); setMessage(null); }} />
                {zh ? "这个服务不需要密钥（常见于本地 AI）" : "This service needs no key (common for local AI)"}
              </label> : null}
            </div>
            <div>
              <label htmlFor={`${uid}-model`} className="field-label">{zh ? "模型" : "Model"}</label>
              {manual ? <input id={`${uid}-model`} className="input w-full" maxLength={200} value={model} disabled={!!busy}
                onChange={event => { setModel(event.target.value); setMessage(null); }} placeholder={zh ? "输入准确的模型名称" : "Enter the exact model name"} />
                : <select id={`${uid}-model`} className="input w-full" disabled={!!busy || models.length === 0} value={model}
                  onChange={event => { setModel(event.target.value); setMessage(null); }}>
                  <option value="">{models.length ? (zh ? "请选择模型" : "Choose a model") : (zh ? "测试并保存时会读取模型" : "Test and save will look up models")}</option>
                  {models.map(id => <option key={id} value={id}>{id}{candidates.includes(id) ? (zh ? "（推荐先试）" : " (suggested)") : ""}</option>)}
                </select>}
              <p className="field-help">{zh ? "列表来自服务商。连接测试会确认模型能返回 TrueDraft 需要的格式。" : "Your provider supplies this list. The connection test checks the response format TrueDraft needs."}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <button type="button" className="btn btn-secondary btn-sm" disabled={!!busy || !baseUrl.trim()}
                  onClick={async () => { setBusy("models"); setMessage(null); try { await loadModels(); } finally { setBusy(null); } }}>
                  {busy === "models" ? (zh ? "正在读取…" : "Reading…") : (zh ? "读取可用模型" : "Load available models")}
                </button>
                {!manual ? <button type="button" className="btn btn-ghost btn-sm" disabled={!!busy} onClick={() => setManual(true)}>
                  {zh ? "手动填写模型" : "Enter model manually"}
                </button> : null}
              </div>
            </div>
            <p className="text-xs text-ink-soft">{zh ? "测试使用一条示例消息，云端服务可能计费。密钥在本机加密保存。" : "The test sends a short example request. Cloud services may charge for it. Your API key is encrypted on this device."}</p>
          </> : null}
          <button type="submit" className="btn btn-primary" disabled={!!busy || (provider === "none" && saved?.provider === "none" && !saved.loadError)}>
            {provider === "none" ? (zh ? "关闭 AI" : "Turn off AI")
              : busy === "save" ? (zh ? "正在测试连接…" : "Testing connection…")
                : (zh ? "测试并保存" : "Test and save")}
          </button>
          {message ? <p role={message.error ? "alert" : "status"} className={`notice text-sm ${message.error ? "notice-error" : "notice-info"}`}>{message.text}</p> : null}
        </form>
        <ConfirmDialog open={confirmOff} onOpenChange={setConfirmOff}
          title={zh ? "关闭 AI 并清除密钥？" : "Turn off AI and remove the key?"}
          body={zh ? "再次启用 AI 时，需要重新填写密钥。你可以继续写作和保存草稿。" : "You’ll need to enter the key again to turn AI back on. You can still write and save drafts."}
          confirmLabel={zh ? "关闭并清除密钥" : "Turn off and remove key"}
          onConfirm={async () => { setConfirmOff(false); await save(); }} />
      </>}
    </section>
  );
}
