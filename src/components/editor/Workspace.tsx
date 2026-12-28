"use client";
import Link from "next/link";
import { findQuoteEvidence } from "@/lib/feedback-evidence";
import { DropdownMenu, Tabs } from "radix-ui";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { useI18n } from "@/i18n/client";
import { formatDate } from "@/i18n/translate";
import { apiFetch, runAiTool } from "@/lib/api-client";
import { AI_SETTINGS_HREF } from "@/lib/ai-connection";
import { INITIAL_AI_PROGRESS } from "@/lib/ai-progress";
import { ESSAY_STATUSES } from "@/lib/constants";
import { customWritingLimit, measureDraft } from "@/lib/supplement-coaching";
import type { SupplementPrompt } from "@/db/schema";
import { PromptWorkbench } from "./PromptWorkbench";
import { countWords } from "@/lib/wordcount";
import { DraftSaver, type SaveStatus } from "@/lib/draft-saver";
import { ConfirmDialog, Dialog } from "@/components/ui/Dialog";
import { useToast } from "@/components/ui/Toaster";
import { ConsentDialog } from "./ConsentDialog";
import { EssayForm, type EssayFormValues } from "./EssayForm";
import { FeedbackPanel, type LatestFeedback } from "./FeedbackPanel";
import { VersionsPanel } from "./VersionsPanel";
import { ToolsPanel } from "@/components/tools/ToolsPanel";
import { ShowPassageContext } from "@/components/feedback/bits";
import type { ActiveAiRun, SavedNote, WorkspaceAi, WorkspaceEssay, WorkspaceRun, WorkspaceVersion } from "./types";

export type RunToolFn = (
  kind: string,
  body: Record<string, unknown>,
) => Promise<{ ok: true; runId: string; result: unknown; isMock: boolean; redactionCount: number } | { ok: false; code: string }>;

type Props = {
  essay: WorkspaceEssay;
  versions: WorkspaceVersion[];
  runs: WorkspaceRun[];
  latestFeedback: LatestFeedback | null;
  ai: WorkspaceAi;
  notes: SavedNote[];
  listOptions?: { id: string; name: string; schoolName?: string }[];
  startCoaching?: boolean;
  practiceModule?: string;
  supplement?: { prompt: SupplementPrompt; sourceUrl: string | null; verification?: { referenceUrl?: string } | null } | null;
};

export function Workspace({ essay, versions, runs, latestFeedback, ai, notes, listOptions = [], startCoaching = false, practiceModule, supplement }: Props) {
  const { t, locale } = useI18n();
  const router = useRouter();
  const notify = useToast();
  const uid = useId();

  const [draft, setDraft] = useState(essay.draft);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>({ state: "saved", savedAt: null });
  const [loadingServerCopy, setLoadingServerCopy] = useState(false);
  const [selection, setSelection] = useState("");
  const [showPrompt, setShowPrompt] = useState(true);
  const [tab, setTab] = useState(startCoaching ? "tools" : "feedback");
  const [localConsent, setLocalConsent] = useState<{ policy: string | undefined; granted: boolean }>();
  const consentCurrent = localConsent && localConsent.policy === ai.policyVersion ? localConsent.granted : ai.consentCurrent;
  const [consentOpen, setConsentOpen] = useState(false);
  const pendingRun = useRef<null | { run: () => void; cancel: () => void }>(null);
  const [versionDialog, setVersionDialog] = useState(false);
  const [versionNote, setVersionNote] = useState("");
  const [savingVersion, setSavingVersion] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [status, setStatus] = useState(essay.status);
  const [activeRun, setActiveRun] = useState<ActiveAiRun | null>(null);
  const [feedback, setFeedback] = useState<LatestFeedback | null>(latestFeedback);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);

  // After a run completes the server re-renders with the stored result (incl. model and version).
  // Adjust state while rendering when the prop changes (React's recommended pattern, no effect).
  const [seenRunId, setSeenRunId] = useState(latestFeedback?.runId);
  if (latestFeedback && latestFeedback.runId !== seenRunId) {
    setSeenRunId(latestFeedback.runId);
    setFeedback(latestFeedback);
  }

  // Event handlers read the latest text through this ref; it's updated after each render.
  const draftRef = useRef(draft);
  useLayoutEffect(() => {
    draftRef.current = draft;
  }, [draft]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const words = countWords(draft);
  const limit = essay.wordLimit;
  const activeLimit = limit ? { ...customWritingLimit(essay.promptText, limit), limitText: supplement?.prompt.limit === limit && supplement.prompt.unit === "words" ? supplement.prompt.limitText : `${limit} words` } : supplement?.prompt ?? customWritingLimit(essay.promptText, null);
  const measured = measureDraft(draft, activeLimit);

  /* ------------------------------ autosave ------------------------------ */
  // One saver per essay. It sends saves one at a time with the revision they are based on, and
  // only marks text as saved once the server has acknowledged exactly that text.
  const [saver] = useState(
    () =>
      new DraftSaver({
      initialText: essay.draft,
      initialRevision: essay.draftRevision,
      onStatus: setSaveStatus,
      send: async (content, baseRevision) => {
        const res = await apiFetch<{ savedAt: string; revision: number }>(`/api/essays/${essay.id}/draft`, {
          method: "PUT",
          body: { draft: content, baseRevision },
        });
        return res.ok ? { ok: true, revision: res.data.revision, savedAt: res.data.savedAt } : res;
      },
    }),
  );
  useEffect(() => () => saver.dispose(), [saver]);

  const save = useCallback(() => saver.flush(), [saver]);

  useEffect(() => {
    saver.update(draft);
  }, [draft, saver]);

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (saver.isDirty()) e.preventDefault();
    };
    const hidden = () => {
      if (document.visibilityState === "hidden" && saver.isDirty()) void saver.flush();
    };
    // In-app links don't fire beforeunload: wait for the save first, or ask before leaving.
    const navigate = (e: MouseEvent) => {
      if (!saver.isDirty() || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin || (url.pathname === window.location.pathname && url.hash)) return;
      e.preventDefault();
      e.stopPropagation();
      void saver.flush().then((ok) => {
        if (ok || window.confirm(t("editor.autosave.leaveUnsaved"))) {
          if (!ok) saver.dispose();
          router.push(url.pathname + url.search + url.hash);
        }
      });
    };
    window.addEventListener("beforeunload", warn);
    document.addEventListener("visibilitychange", hidden);
    document.addEventListener("click", navigate, true);
    return () => {
      window.removeEventListener("beforeunload", warn);
      document.removeEventListener("visibilitychange", hidden);
      document.removeEventListener("click", navigate, true);
    };
  }, [saver, router, t]);

  async function copyMyText() {
    try {
      await navigator.clipboard.writeText(draftRef.current);
      notify(t("editor.autosave.copied"), "success");
    } catch {
      textareaRef.current?.select();
      notify(t("editor.autosave.copyManually"), "info");
    }
  }

  async function loadServerCopy() {
    if (!window.confirm(t("editor.autosave.loadServerConfirm"))) return;
    setLoadingServerCopy(true);
    const res = await apiFetch<{ essay: { draft: string; draftRevision: number } }>(`/api/essays/${essay.id}`);
    setLoadingServerCopy(false);
    if (!res.ok) {
      notify(t(`errors.${res.code}` as never), "error");
      return;
    }
    saver.acceptServer(res.data.essay.draft, res.data.essay.draftRevision);
    setDraft(res.data.essay.draft);
  }

  /** Exports read the stored draft, so they only proceed once the latest text is saved. */
  async function exportAs(format: "md" | "txt") {
    if (!(await save())) {
      notify(t("editor.autosave.exportBlocked"), "error");
      return;
    }
    // A file download from an API route, not page navigation.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.href = `/api/essays/${essay.id}/export?format=${format}`;
  }

  // Grow the textarea with its content so the page scrolls naturally on every device.
  useLayoutEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    const borderHeight = el.offsetHeight - el.clientHeight;
    el.style.height = `${Math.max(el.scrollHeight + borderHeight, 420)}px`;
  }, [draft]);

  function captureSelection() {
    const el = textareaRef.current;
    if (!el) return;
    const text = el.value.slice(el.selectionStart, el.selectionEnd).trim();
    if (text) setSelection(text);
  }

  /* ------------------------------ versions ------------------------------ */
  async function saveVersion(note: string | null) {
    setSavingVersion(true);
    // The version stores exactly the text submitted here; the working draft is saved separately.
    const content = draftRef.current;
    void save();
    const res = await apiFetch<{ versionNumber: number; unchanged?: boolean }>(`/api/essays/${essay.id}/versions`, {
      method: "POST",
      body: { content, note },
    });
    setSavingVersion(false);
    if (res.ok) {
      setVersionDialog(false);
      setVersionNote("");
      notify(res.data.unchanged ? t("editor.noChangesSinceVersion") : t("editor.versionSaved", { n: res.data.versionNumber }), res.data.unchanged ? "info" : "success");
      router.refresh();
      return true;
    }
    notify(t(`errors.${res.code}` as never), "error");
    return false;
  }

  /* ------------------------------ AI runs ------------------------------- */
  const executeTool = useCallback(
    async (kind: string, body: Record<string, unknown>): ReturnType<RunToolFn> => {
      void save();
      setActiveRun({ kind, ...INITIAL_AI_PROGRESS });
      const result = await runAiTool(essay.id, kind, body, (progress) => setActiveRun({ kind, ...progress }));
      setActiveRun(null);
      if (!result.ok && result.code === "consent_required") setLocalConsent({ policy: ai.policyVersion, granted: false });
      router.refresh();
      return result.ok ? result : { ok: false, code: result.code };
    },
    [ai.policyVersion, essay.id, router, save],
  );

  /** Run an AI tool, first asking for consent if this account has not agreed to the current policy. */
  const runTool: RunToolFn = useCallback(
    async (kind, body) => {
      if (!ai.configured) return { ok: false, code: "ai_not_configured" };
      if (consentCurrent) return executeTool(kind, body);
      return new Promise((resolve) => {
        pendingRun.current = {
          run: () => void executeTool(kind, body).then(resolve),
          cancel: () => resolve({ ok: false, code: "cancelled" }),
        };
        setConsentOpen(true);
      });
    },
    [ai.configured, consentCurrent, executeTool],
  );

  async function getFeedback() {
    setFeedbackError(null);
    setTab("feedback");
    const submitted = draftRef.current;
    const result = await runTool("full_feedback", { content: submitted });
    if (result.ok) {
      setFeedback((prev) => ({
        versionContent: submitted,
        taskStates: {},
        previous:
          prev && prev.result.material !== "insufficient"
            ? { createdAt: prev.createdAt, versionNumber: prev.versionNumber, categories: prev.result.categories.map((c) => ({ key: c.key, label: c.label })) }
            : (prev?.previous ?? null),
        runId: result.runId,
        result: result.result as LatestFeedback["result"],
        createdAt: new Date().toISOString(),
        modelName: "",
        versionNumber: null,
        isMock: result.isMock,
        redactionCount: result.redactionCount,
      }));
      if ((result as { reused?: boolean }).reused) notify(t("feedback.reused"), "info");
    } else if (result.code !== "cancelled") {
      setFeedbackError(result.code);
    }
  }

  async function agreeToConsent() {
    const res = await apiFetch("/api/consent", { method: "POST", body: { consentType: "ai_processing", action: "grant", policyVersion: ai.policyVersion } });
    if (!res.ok) {
      notify(t(`errors.${res.code}` as never), "error");
      router.refresh();
      return;
    }
    setLocalConsent({ policy: ai.policyVersion, granted: true });
    const pending = pendingRun.current;
    pendingRun.current = null;
    setConsentOpen(false);
    pending?.run();
  }

  async function saveWithoutAi() {
    pendingRun.current?.cancel();
    pendingRun.current = null;
    setConsentOpen(false);
    if (draftRef.current.trim()) await saveVersion(null);
  }

  /* ------------------------------ meta ---------------------------------- */
  async function changeStatus(next: string) {
    setStatus(next);
    const res = await apiFetch(`/api/essays/${essay.id}`, { method: "PATCH", body: { status: next } });
    if (!res.ok) notify(t(`errors.${res.code}` as never), "error");
  }

  async function deleteEssay() {
    setDeleting(true);
    const res = await apiFetch(`/api/essays/${essay.id}`, { method: "DELETE" });
    setDeleting(false);
    if (res.ok) {
      saver.dispose();
      notify(t("dashboard.deleted"));
      router.push("/dashboard");
      router.refresh();
    } else notify(t(`errors.${res.code}` as never), "error");
  }

  async function duplicate() {
    if (!(await save())) {
      notify(t("editor.autosave.duplicateBlocked"), "error");
      return;
    }
    const res = await apiFetch<{ id: string }>(`/api/essays/${essay.id}/duplicate`, { method: "POST" });
    if (res.ok) {
      notify(t("dashboard.duplicated"));
      router.push(`/essays/${res.data.id}`);
    } else notify(t(`errors.${res.code}` as never), "error");
  }

  /** Select a quoted passage in the editor and bring it into view. */
  const showPassage = useCallback(
    (quote: string) => {
      const el = textareaRef.current;
      if (!el) return;
      const text = draftRef.current;
      const evidence = findQuoteEvidence(text, quote);
      if (!evidence) {
        notify(t("feedback.passageMoved"), "info");
        return;
      }
      el.focus({ preventScroll: true });
      const { start, end } = evidence;
      el.setSelectionRange(start, end);
      setSelection(quote);
      // The editor grows with its content, so scroll the page to the passage's approximate position.
      const rect = el.getBoundingClientRect();
      const offset = (start / Math.max(1, text.length)) * el.scrollHeight;
      window.scrollTo({ top: window.scrollY + rect.top + offset - window.innerHeight / 3, behavior: "smooth" });
    },
    [notify, t],
  );

  function loadVersion(content: string) {
    setDraft(content);
    textareaRef.current?.focus();
  }

  const saveLabel =
    saveStatus.state === "saving"
      ? t("editor.autosave.saving")
      : saveStatus.state === "dirty"
        ? t("editor.autosave.unsaved")
        : saveStatus.state === "error"
          ? saveStatus.retrying
            ? t("editor.autosave.errorRetrying")
            : t("editor.autosave.error")
          : saveStatus.state === "conflict"
            ? t("editor.autosave.conflictShort")
            : saveStatus.savedAt
              ? t("editor.autosave.saved", { time: saveStatus.savedAt.toLocaleTimeString(locale === "zh-CN" ? "zh-CN" : "en-US", { hour: "2-digit", minute: "2-digit" }) })
              : t("editor.autosave.idle");
  const saveProblem = saveStatus.state === "error" || saveStatus.state === "conflict";

  const formInitial: Partial<EssayFormValues> = {
    title: essay.title,
    applicationType: essay.applicationType as EssayFormValues["applicationType"],
    promptText: essay.promptText,
    targetSchool: essay.targetSchool ?? "",
    wordLimit: essay.wordLimit ? String(essay.wordLimit) : "",
    feedbackLanguage: essay.feedbackLanguage,
    focusAreas: essay.focusAreas as EssayFormValues["focusAreas"],
    context: essay.context,
    listEntryId: essay.listEntryId ?? "",
  };

  const busy = activeRun !== null;
  const menuItem = "cursor-pointer rounded-md px-3 py-2 text-sm outline-none data-[highlighted]:bg-paper-2";

  return (
    <div className="container-page py-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <Link href="/dashboard" className="text-sm">← {t("editor.backToDashboard")}</Link>
          <h1 className="mt-1 truncate text-2xl font-semibold sm:text-3xl">{essay.title}</h1>
          <p className="text-sm text-ink-soft">
            {t(`appType.${essay.applicationType}` as never)}
            {essay.targetSchool ? ` · ${essay.targetSchool}` : ""}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor={`${uid}-status`} className="sr-only">{t("editor.statusLabel")}</label>
          <select id={`${uid}-status`} className="input !min-h-9 !w-auto !py-1 text-sm" value={status} onChange={(e) => changeStatus(e.target.value)}>
            {ESSAY_STATUSES.map((s) => <option key={s} value={s}>{t(`status.${s}` as never)}</option>)}
          </select>
          <DropdownMenu.Root>
            <DropdownMenu.Trigger className="btn btn-secondary btn-sm">{t("editor.export")} ▾</DropdownMenu.Trigger>
            <DropdownMenu.Portal>
              <DropdownMenu.Content align="end" sideOffset={4} className="z-40 min-w-56 rounded-lg border border-line bg-card p-1 shadow-lg">
                <DropdownMenu.Item className={menuItem} onSelect={() => void exportAs("md")}>
                  {t("editor.exportMd")}
                </DropdownMenu.Item>
                <DropdownMenu.Item className={menuItem} onSelect={() => void exportAs("txt")}>
                  {t("editor.exportTxt")}
                </DropdownMenu.Item>
                <DropdownMenu.Separator className="my-1 h-px bg-line" />
                <DropdownMenu.Item className={menuItem} onSelect={duplicate}>{t("editor.duplicate")}</DropdownMenu.Item>
                <DropdownMenu.Item className={`${menuItem} text-coral-dark`} onSelect={() => setDeleteOpen(true)}>{t("editor.deleteEssay")}</DropdownMenu.Item>
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {practiceModule ? <Link href={`/writing-lab/${practiceModule}?essay=${essay.id}`} className="btn btn-secondary btn-sm">{locale === "zh-CN" ? "针对本题的写作练习" : "Practice for this prompt"}</Link> : null}
        <Link href={`/writing-lab/outline?essay=${essay.id}`} className="btn btn-secondary btn-sm">{locale === "zh-CN" ? "段落提纲" : "Build an outline"}</Link>
        <Link href={`/writing-lab/revision?essay=${essay.id}`} className="btn btn-secondary btn-sm">{locale === "zh-CN" ? "提交前自查" : "Final self-check"}</Link>
        <Link href="/essays/materials" className="btn btn-secondary btn-sm">{locale === "zh-CN" ? "我的素材库" : "My material"}</Link>
      </div>
      {!ai.configured ? <div className="notice notice-warn mt-4 flex flex-wrap items-center gap-3 text-sm">
        <p>{t(ai.settingsEditable ? "editor.desktopAiDisabled" : "editor.aiDisabled")}</p>
        {ai.settingsEditable ? <Link href={AI_SETTINGS_HREF} className="btn btn-secondary btn-sm">{t("editor.openAiSettings")}</Link> : null}
      </div> : null}
      {ai.configured && ai.isMock ? <p className="notice notice-warn mt-4 text-sm">{t("editor.aiMock")}</p> : null}

      <ShowPassageContext.Provider value={showPassage}>
      <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1fr)_26rem] xl:grid-cols-[minmax(0,1fr)_30rem]">
        {/* Editor column */}
        <div className="min-w-0">
          <section className="card p-4" aria-labelledby={`${uid}-prompt`}>
            <div className="flex items-center justify-between gap-2">
              <h2 id={`${uid}-prompt`} className="font-sans text-sm font-semibold uppercase tracking-wide text-ink-soft">{t("editor.promptHeading")}</h2>
              <button type="button" className="btn btn-ghost btn-sm" aria-expanded={showPrompt} aria-controls={`${uid}-prompt-body`} onClick={() => setShowPrompt((v) => !v)}>
                {showPrompt ? t("editor.hidePrompt") : t("editor.showPrompt")}
              </button>
            </div>
            <p id={`${uid}-prompt-body`} hidden={!showPrompt} className="mt-2 whitespace-pre-wrap">{essay.promptText}</p>
          </section>

          {essay.promptText.trim() ? <PromptWorkbench key={`${essay.id}:${essay.promptText}`} essayId={essay.id} input={{ ...activeLimit, prompt: essay.promptText, school: essay.targetSchool, requirement: supplement?.prompt.requirement }} sourceUrl={supplement?.sourceUrl} referenceUrl={supplement?.verification?.referenceUrl} summary={supplement?.prompt.wording === "summary"} draft={draft} otherSchools={listOptions.filter(o => essay.listEntryId ? o.id !== essay.listEntryId : o.schoolName !== essay.targetSchool).map(o => o.schoolName ?? o.name)} notes={notes} open={startCoaching} /> : null}

          {saveStatus.state === "conflict" ? (
            <div className="notice notice-warn mt-4" role="alert">
              <p className="font-semibold">{t("editor.autosave.conflictTitle")}</p>
              <p className="mt-1 text-sm">{t("editor.autosave.conflictBody")}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" className="btn btn-primary btn-sm" onClick={() => void saver.overwriteServer()}>{t("editor.autosave.keepMine")}</button>
                <button type="button" className="btn btn-secondary btn-sm" disabled={loadingServerCopy} onClick={() => void loadServerCopy()}>{t("editor.autosave.loadServer")}</button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => void copyMyText()}>{t("editor.autosave.copyMine")}</button>
              </div>
            </div>
          ) : null}
          {saveStatus.state === "error" ? (
            <div className="notice notice-warn mt-4" role="alert">
              <p className="text-sm">{t("editor.autosave.errorBody")}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" className="btn btn-primary btn-sm" onClick={() => void save()}>{t("editor.autosave.retryNow")}</button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => void copyMyText()}>{t("editor.autosave.copyMine")}</button>
              </div>
            </div>
          ) : null}

          <div className="mt-4 rounded-xl border border-line bg-card px-3 py-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-sm">
                <p id={`${uid}-wc`} aria-live="polite" className="font-medium">
                  {limit ? t("editor.wordCountOf", { count: words, limit }) : t("editor.wordCount", { count: words })}
                  {limit ? (
                    <span className={`ml-2 ${words > limit ? "text-amber" : "text-ink-soft"}`}>
                      ({words > limit ? t("editor.overBy", { count: words - limit }) : t("editor.remaining", { count: limit - words })})
                    </span>
                  ) : null}
                </p>
                <p className="text-xs text-ink-soft">{locale==="zh-CN"?"字符数（含空格）":"Characters (with spaces)"} {measured.characters} · {locale==="zh-CN"?"不含空白":"without whitespace"} {Array.from(draft.replace(/\s/gu, "")).length}</p>
                {activeLimit.unit === "characters" ? <p className="text-xs tabular-nums" aria-live="polite">{activeLimit.limitText}{measured.remaining != null ? <span className={measured.remaining < 0 ? "text-amber font-semibold" : "text-ink-soft"}> · {Math.abs(measured.remaining)} {locale === "zh-CN" ? (measured.remaining < 0 ? "字符超出" : "字符可用") : (`${Math.abs(measured.remaining) === 1 ? "character" : "characters"} ${measured.remaining < 0 ? "over" : "remaining"}`)}</span> : null}</p> : null}
                <p id={`${uid}-save`} className={`text-xs ${saveProblem ? "text-coral-dark" : "text-ink-soft"}`} role="status">
                  {saveLabel}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setVersionDialog(true)} disabled={!draft.trim()}>
                  {t("editor.saveVersion")}
                </button>
                <button type="button" className="btn btn-primary btn-sm" onClick={getFeedback} disabled={!ai.configured || busy || !draft.trim()} aria-describedby={ai.configured ? `${uid}-privacy` : undefined}>
                  {busy && activeRun?.kind === "full_feedback" ? t("tools.running") : t("editor.getFeedback")}
                </button>
              </div>
            </div>
            {ai.configured ? (
              <p id={`${uid}-privacy`} className="mt-2 text-xs text-ink-soft">
                {t("editor.feedbackPrivacy", { provider: ai.providerName ?? "—" })}{" "}
                <Link href="/privacy">{t("editor.feedbackPrivacyLink")}</Link>
              </p>
            ) : null}
          </div>
          <div className="mt-3">
            <label htmlFor={`${uid}-editor`} className="mb-2 block text-sm font-semibold text-ink">{t("editor.editorLabel")}</label>
            <textarea
              id={`${uid}-editor`}
              ref={textareaRef}
              className="paper-lines block w-full resize-none rounded-[var(--radius-card)] border border-line bg-card px-4 py-4 font-serif text-[1.075rem] leading-8 wrap-break-word text-ink focus-visible:outline-3 focus-visible:outline-focus sm:px-6"
              wrap="soft"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onSelect={captureSelection}
              onKeyUp={captureSelection}
              onMouseUp={captureSelection}
              onBlur={() => void save()}
              spellCheck
              aria-describedby={`${uid}-wc ${uid}-save`}
            />
          </div>

          <p className="mt-2 text-xs text-ink-faint">{t("editor.wordCountNote")}</p>
          <a href={`#${uid}-panel`} className="btn btn-secondary btn-sm mt-3 lg:hidden">{t("editor.openPanel")} ↓</a>
        </div>

        {/* Side panel */}
        <aside id={`${uid}-panel`} aria-label={t("editor.panelLabel")} className="min-w-0 lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)] lg:self-start lg:overflow-y-auto">
          <Tabs.Root value={tab} onValueChange={setTab}>
            <Tabs.List className="flex gap-1 overflow-x-auto rounded-xl border border-line bg-paper-2 p-1" aria-label={t("editor.panelLabel")}>
              {(["feedback", "tools", "versions", "details"] as const).map((k) => (
                <Tabs.Trigger
                  key={k}
                  value={k}
                  className="min-h-10 flex-1 whitespace-nowrap rounded-lg px-3 text-sm font-semibold text-ink-soft data-[state=active]:bg-card data-[state=active]:text-ink data-[state=active]:shadow-sm"
                >
                  {t(`editor.tabs.${k}` as never)}
                </Tabs.Trigger>
              ))}
            </Tabs.List>
            <Tabs.Content value="feedback" className="mt-4 focus-visible:outline-none">
              <FeedbackPanel
                essayId={essay.id}
                feedback={feedback}
                runs={runs}
                versions={versions}
                activeRun={activeRun}
                error={feedbackError}
                onRetry={getFeedback}
                aiConfigured={ai.configured}
                aiSettingsEditable={Boolean(ai.settingsEditable)}
                onDeletedAll={() => setFeedback(null)}
                draft={draft}
              />
            </Tabs.Content>
            <Tabs.Content value="tools" className="mt-4 focus-visible:outline-none" forceMount hidden={tab !== "tools"}>
              <ToolsPanel
                essayId={essay.id}
                runTool={runTool}
                activeRun={activeRun}
                selection={selection}
                onUseSelection={captureSelection}
                words={words}
                wordLimit={limit}
                aiConfigured={ai.configured}
                notes={notes}
                initialCoaching={startCoaching}
                getDraft={() => draftRef.current}
              />
            </Tabs.Content>
            <Tabs.Content value="versions" className="mt-4 focus-visible:outline-none">
              <VersionsPanel essayId={essay.id} versions={versions} onLoad={loadVersion} />
            </Tabs.Content>
            <Tabs.Content value="details" className="mt-4 focus-visible:outline-none">
              <div className="card p-4">
                <h2 className="text-lg font-semibold">{t("essayForm.editTitle")}</h2>
                <div className="mt-4">
                  <EssayForm mode={{ kind: "edit", essayId: essay.id }} initial={formInitial} defaultLanguage={essay.feedbackLanguage} listOptions={listOptions} />
                </div>
              </div>
              <div className="card mt-4 p-4">
                <button type="button" className="btn btn-danger w-full" onClick={() => setDeleteOpen(true)}>
                  {t("editor.deleteEssay")}
                </button>
              </div>
            </Tabs.Content>
          </Tabs.Root>
          <p className="mt-4 text-xs text-ink-soft">{t("disclaimer.main")}</p>
          <p className="mt-2 text-xs text-ink-faint">{t("common.lastEdited", { date: formatDate(essay.updatedAt, locale, true) })}</p>
        </aside>
      </div>
      </ShowPassageContext.Provider>

      <ConsentDialog
        key={ai.policyVersion}
        open={consentOpen}
        onOpenChange={(o) => {
          setConsentOpen(o);
          if (!o) {
            pendingRun.current?.cancel();
            pendingRun.current = null;
          }
        }}
        ai={ai}
        onAgree={agreeToConsent}
        onSaveOnly={saveWithoutAi}
      />

      <Dialog
        open={versionDialog}
        onOpenChange={setVersionDialog}
        title={t("editor.saveVersion")}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setVersionDialog(false)}>{t("common.cancel")}</button>
            <button type="button" className="btn btn-primary" disabled={savingVersion} onClick={() => saveVersion(versionNote.trim() || null)}>
              {savingVersion ? t("common.saving") : t("editor.saveVersion")}
            </button>
          </>
        }
      >
        <label htmlFor={`${uid}-note`} className="field-label">{t("editor.versionNote")} <span className="font-normal text-ink-faint">({t("common.optional")})</span></label>
        <input id={`${uid}-note`} className="input" maxLength={200} value={versionNote} onChange={(e) => setVersionNote(e.target.value)} aria-describedby={`${uid}-note-help`} />
        <p id={`${uid}-note-help`} className="field-help">{t("editor.versionNoteHelp")}</p>
      </Dialog>

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={t("dashboard.deleteTitle")}
        body={t("dashboard.deleteBody", { title: essay.title })}
        confirmLabel={t("dashboard.deleteConfirm")}
        busy={deleting}
        onConfirm={deleteEssay}
      />
    </div>
  );
}
