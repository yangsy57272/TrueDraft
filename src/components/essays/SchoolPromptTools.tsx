"use client";
import { useI18n } from "@/i18n/client";

export function ExportSchoolPlan({ name, cycle, sourceUrl, verification, tasks }: {
  name: string; cycle: string; sourceUrl: string | null; verification?: { checkedAt: string; note: string; referenceUrl?: string } | null; tasks: { order: number; prompt: string; requirement: string | null; limitText: string | null; sourceUrl?: string; drafts: { title: string; status: string }[] }[];
}) {
  const { locale } = useI18n();
  function download() {
    const contents = [`# ${name} — ${cycle}`, "Confirm exact wording, applicable tasks and limits in your application.", sourceUrl ?? "", verification ? `Checked ${verification.checkedAt}: ${verification.note}` : "", verification?.referenceUrl ? `Current-cycle external report (verify in application): ${verification.referenceUrl}` : "", ...tasks.flatMap(task => [
      `## ${task.order}. ${task.requirement ?? "Check requirement"} · ${task.limitText ?? "Check limit"}`,
      task.prompt,
      task.sourceUrl ?? "",
      ...task.drafts.map(draft => `- ${draft.title} (${draft.status})`),
      ...(task.drafts.length ? [] : ["- [ ] Start / decide whether this task applies"]),
    ])].filter(Boolean).join("\n\n");
    const url = URL.createObjectURL(new Blob([contents], { type: "text/markdown;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "truedraft-school-writing-plan.md";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return <button className="btn btn-secondary btn-sm" type="button" onClick={download}>{locale === "zh-CN" ? "下载本校写作计划" : "Download school writing plan"}</button>;
}
