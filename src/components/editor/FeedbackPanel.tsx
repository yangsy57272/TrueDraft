"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useI18n } from "@/i18n/client";
import { formatDate } from "@/i18n/translate";
import { AI_SETTINGS_HREF } from "@/lib/ai-connection";
import { apiFetch } from "@/lib/api-client";
import { ConfirmDialog } from "@/components/ui/Dialog";
import { useToast } from "@/components/ui/Toaster";
import { FeedbackView, type FullFeedbackResult } from "@/components/feedback/FeedbackView";
import { RevisionOverview } from "@/components/feedback/RevisionOverview";
import { ProgressStages } from "./ProgressStages";
import type { ActiveAiRun, WorkspaceRun, WorkspaceVersion } from "./types";

export type LatestFeedback = {
  runId: string;
  /** Text of the version this feedback was given on (null if unknown). */
  versionContent?: string | null;
  taskStates?: Record<string, "todo" | "doing" | "done">;
  previous?: { createdAt: string; versionNumber: number | null; categories: { key: string; label: string }[] } | null;
  result: FullFeedbackResult;
  createdAt: string;
  modelName: string;
  versionNumber: number | null;
  isMock: boolean;
  redactionCount: number;
};

type Props = {
  essayId: string;
  feedback: LatestFeedback | null;
  runs: WorkspaceRun[];
  versions: WorkspaceVersion[];
  activeRun: ActiveAiRun | null;
  error: string | null;
  onRetry: () => void;
  aiConfigured: boolean;
  aiSettingsEditable: boolean;
  onDeletedAll: () => void;
  /** The live editor text, to tell whether the feedback still describes it. */
  draft: string;
};

export function FeedbackPanel({ essayId, feedback, runs, versions, activeRun, error, onRetry, aiConfigured, aiSettingsEditable, onDeletedAll, draft }: Props) {
  const { t, locale } = useI18n();
  const router = useRouter();
  const notify = useToast();
  const [confirmAll, setConfirmAll] = useState(false);
  const [busy, setBusy] = useState(false);
  const versionById = new Map(versions.map((v) => [v.id, v.versionNumber]));
  const latestRun = runs.find(run => run.kind === "full_feedback");
  const pending = latestRun?.status === "pending" && !activeRun;
  const failure = error ?? (latestRun?.status === "failed" ? latestRun.errorCode ?? "ai_unavailable" : null);
  const visibleFailure = !activeRun && !pending ? failure : null;
  const configurationError = visibleFailure === "ai_key_rejected" || visibleFailure === "ai_model_or_endpoint_not_found" ||
    visibleFailure === "ai_request_unsupported" || visibleFailure === "ai_not_configured";

  useEffect(() => {
    if (!pending) return;
    const refresh = window.setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, 5_000);
    return () => window.clearInterval(refresh);
  }, [pending, router]);

  async function deleteAll() {
    setBusy(true);
    const res = await apiFetch(`/api/essays/${essayId}/feedback`, { method: "DELETE" });
    setBusy(false);
    setConfirmAll(false);
    if (res.ok) {
      notify(t("feedback.deletedAll"));
      onDeletedAll();
      router.refresh();
    } else notify(t(`errors.${res.code}` as never), "error");
  }

  async function deleteOne(runId: string) {
    const res = await apiFetch(`/api/essays/${essayId}/feedback/${runId}`, { method: "DELETE" });
    if (res.ok) {
      notify(t("feedback.deleted"));
      if (feedback?.runId === runId) onDeletedAll();
      router.refresh();
    } else notify(t(`errors.${res.code}` as never), "error");
  }

  return (
    <div className="space-y-4">
      {activeRun?.kind === "full_feedback" ? <ProgressStages progress={activeRun} kind="full_feedback" /> : null}
      {pending ? <p className="notice notice-info" role="status">{t("feedback.pendingResume")}</p> : null}
      {visibleFailure ? (
        <div className="notice notice-error" role="alert">
          <p>{t(`errors.${visibleFailure}` as never)}</p>
          {configurationError && aiSettingsEditable ? (
            <Link href={AI_SETTINGS_HREF} className="btn btn-secondary btn-sm mt-2">{t("editor.openAiSettings")}</Link>
          ) : configurationError ? (
            <p className="mt-1 text-sm">{t("feedback.contactAiAdmin")}</p>
          ) : aiConfigured && draft.trim() ? (
            <button type="button" className="btn btn-secondary btn-sm mt-2" onClick={onRetry}>{t("common.tryAgain")}</button>
          ) : null}
        </div>
      ) : null}

      {feedback && !activeRun ? (
        <div>
          {feedback.isMock ? <p className="notice notice-warn mb-3 text-sm" role="note">{feedback.isMock ? t("feedback.mockBanner") : null}</p> : null}
          <p className="text-xs text-ink-soft">
            {feedback.versionNumber
              ? t("feedback.meta", { version: feedback.versionNumber, date: formatDate(feedback.createdAt, locale, true), model: feedback.modelName })
              : t("feedback.metaNoVersion", { date: formatDate(feedback.createdAt, locale, true), model: feedback.modelName })}
          </p>
          {feedback.redactionCount ? <p className="mt-1 text-xs text-ink-soft">{t("feedback.redactedNote", { count: feedback.redactionCount })}</p> : null}
          <p className="notice mt-2 text-sm">{t("feedback.aiNote")}</p>
          <div className="mt-4">
            <RevisionOverview
              key={feedback.runId}
              essayId={essayId}
              runId={feedback.runId}
              data={feedback.result}
              versionNumber={feedback.versionNumber}
              versionContent={feedback.versionContent}
              draft={draft}
              taskStates={feedback.taskStates}
              previous={feedback.previous}
              onRequestNew={onRetry}
              canRequestNew={aiConfigured}
            />
          </div>
          <h3 className="mt-6 text-sm font-semibold uppercase tracking-wide text-ink-soft">{t("feedback.fullDetail")}</h3>
          <div className="mt-2">
            <FeedbackView data={feedback.result} sourceDraft={feedback.versionContent} compact />
          </div>
          <Link href={`/essays/${essayId}/feedback/${feedback.runId}`} className="btn btn-secondary btn-sm mt-4">{t("feedback.viewFull")}</Link>
        </div>
      ) : null}

      {!feedback && !activeRun && !failure && !pending ? (
        <div className="card p-5">
          <h2 className="text-lg font-semibold">{t("feedback.emptyTitle")}</h2>
          <p className="mt-2 text-sm text-ink-soft">{t("feedback.emptyBody")}</p>
        </div>
      ) : null}

      <section className="card p-4" aria-labelledby="fb-history">
        <h2 id="fb-history" className="text-base font-semibold">{t("feedback.history")}</h2>
        {runs.length === 0 ? (
          <p className="mt-2 text-sm text-ink-soft">{t("feedback.historyEmpty")}</p>
        ) : (
          <ul className="mt-2 divide-y divide-line">
            {runs.map((r) => {
              const v = r.essayVersionId ? versionById.get(r.essayVersionId) : null;
              return (
                <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
                  <div className="min-w-0">
                    <p className="font-medium">
                      {t(`feedback.kind.${r.kind}` as never)}
                      {v ? ` · ${t("common.version", { n: v })}` : ""}
                    </p>
                    <p className="text-xs text-ink-soft">
                      {formatDate(r.createdAt, locale, true)}
                      {r.status === "failed" ? ` · ${t("feedback.failed")}` : r.status === "pending" ? ` · ${t("feedback.pending")}` : ""}
                      {r.provider === "mock" ? " · mock" : ""}
                    </p>
                    {r.status === "failed" && r.errorCode && !(r.id === latestRun?.id && r.errorCode === visibleFailure) ? (
                      <p className="mt-1 text-xs text-ink-soft">{t(`errors.${r.errorCode}` as never)}</p>
                    ) : null}
                  </div>
                  <div className="flex gap-1">
                    {r.status === "completed" ? (
                      <Link href={`/essays/${essayId}/feedback/${r.id}`} className="btn btn-ghost btn-sm">{t("feedback.open")}</Link>
                    ) : null}
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => deleteOne(r.id)} aria-label={`${t("feedback.deleteRun")}: ${t(`feedback.kind.${r.kind}` as never)}, ${formatDate(r.createdAt, locale, true)}`}>
                      {t("common.delete")}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        {runs.length ? (
          <button type="button" className="btn btn-danger btn-sm mt-3" onClick={() => setConfirmAll(true)}>{t("feedback.deleteAll")}</button>
        ) : null}
      </section>
      <ConfirmDialog
        open={confirmAll}
        onOpenChange={setConfirmAll}
        title={t("feedback.deleteAll")}
        body={t("feedback.deleteAllConfirm")}
        confirmLabel={t("common.delete")}
        busy={busy}
        onConfirm={deleteAll}
      />
    </div>
  );
}
