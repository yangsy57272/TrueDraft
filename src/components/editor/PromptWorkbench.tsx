"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useI18n } from "@/i18n/client";
import { apiFetch } from "@/lib/api-client";
import { buildCoachingPlan, measureDraft, otherSchoolMentions, type CoachingInput } from "@/lib/supplement-coaching";
import { EvidenceMap, WritingPractice, type EvidenceAnswer } from "@/components/supplements/WritingPractice";
import type { BrainstormTurn, SavedNote } from "./types";

const WORKSHEET = "TrueDraft prompt worksheet / 逐题写作提纲";
const labelKey = (label: { en: string; zh: string }) => `${label.en} / ${label.zh}`;

export function PromptWorkbench({ essayId, input, sourceUrl, referenceUrl, summary, draft, otherSchools, notes, open }: {
  essayId: string; input: CoachingInput; sourceUrl?: string | null; referenceUrl?: string; summary?: boolean; draft: string; otherSchools: string[]; notes: SavedNote[]; open?: boolean;
}) {
  const { locale, t } = useI18n();
  const router = useRouter();
  const zh = locale === "zh-CN";
  const say = (en: string, cn: string) => zh ? cn : en;
  const plan = buildCoachingPlan(input);
  const measure = measureDraft(draft, input);
  const mentions = otherSchoolMentions(draft, otherSchools);
  const marker = `${WORKSHEET}\n${input.prompt.slice(0, 400)}`;
  const latest = notes.find(n => n.turns[0]?.text === marker);
  const [answers, setAnswers] = useState(() => plan.outline.map(({ label }) => {
    const index = latest?.turns.findIndex(turn => turn.role === "coach" && turn.text === labelKey(label)) ?? -1;
    return index !== -1 ? latest?.turns[index + 1]?.text ?? "" : "";
  }));
  const [evidence, setEvidence] = useState<EvidenceAnswer[]>(() => plan.evidence.map(task => {
    const index = latest?.turns.findIndex(turn => turn.role === "coach" && turn.text === `Evidence task ${task.id}`) ?? -1;
    const saved = index >= 0 ? latest?.turns[index + 1]?.text ?? "" : "";
    return { checked: saved.startsWith("[x] "), text: saved.slice(4) };
  }));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function saveWorksheet() {
    setBusy(true);
    setMessage("");
    const turns: BrainstormTurn[] = [{ role: "coach", text: marker }];
    plan.outline.forEach((section, i) => {
      if (answers[i].trim()) turns.push({ role: "coach", text: labelKey(section.label) }, { role: "student", text: answers[i].trim() });
    });
    plan.evidence.forEach((task, i) => {
      if (evidence[i].text.trim() || evidence[i].checked) turns.push({ role: "coach", text: `Evidence task ${task.id}` }, { role: "student", text: `${evidence[i].checked ? "[x]" : "[ ]"} ${evidence[i].text.trim()}` });
    });
    const result = await apiFetch(`/api/essays/${essayId}/brainstorm-notes`, { method: "POST", body: { turns } });
    setBusy(false);
    if (result.ok) {
      setMessage(say("Worksheet saved in your essay notes.", "提纲已保存到当前文书笔记。"));
      router.refresh();
    } else {
      setMessage(t(`errors.${result.code}` as never));
    }
  }

  function download() {
    const text = [WORKSHEET, input.school ?? "", input.prompt, input.limitText ?? "", sourceUrl ?? "", referenceUrl ? `Current-cycle external report: ${referenceUrl}` : "", plan.details?.[zh ? "zh" : "en"] ?? "", ...plan.outline.flatMap((section, index) => [labelKey(section.label), answers[index]]), ...plan.evidence.flatMap((task, i) => [`${evidence[i].checked ? "[x]" : "[ ]"} ${task.excerpt}`, evidence[i].text])].join("\n\n");
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "truedraft-prompt-worksheet.txt";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return <details className="card mt-4 p-4" open={open || undefined}>
    <summary className="cursor-pointer font-semibold text-teal-dark">{say("Prompt workshop · offline", "逐题写作工作坊 · 离线可用")}</summary>
    <div className="mt-3 space-y-4">
      <div>
        <p className="font-medium">{plan.label[zh ? "zh" : "en"]}{input.school ? ` · ${input.school}` : ""}</p>
        {input.requirement ? <p className="text-sm text-ink-soft">{input.requirement}</p> : null}
        {summary ? <p className="text-xs text-amber">{say("Recorded task summary. Confirm the exact wording.", "题目为任务摘要，请核对正式原文。")}</p> : null}
        {sourceUrl ? <a className="text-sm" href={sourceUrl} target="_blank" rel="noopener noreferrer">{say("Official prompt source", "官方题目来源")} ↗</a> : null}
        {referenceUrl ? <p><a className="text-sm" href={referenceUrl} target="_blank" rel="noopener noreferrer">{say("Current-cycle external report (verify in application)", "本季外部题目记录（请在申请系统核对）")} ↗</a></p> : null}
        {plan.details ? <p className="mt-2 rounded-lg bg-teal-soft/50 p-3 text-sm">{plan.details[zh ? "zh" : "en"]}</p> : null}
      </div>
      <div className="rounded-lg border border-line bg-paper-2 p-3">
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 tabular-nums" aria-live="polite">
          <span>{measure.words} {say(measure.words === 1 ? "word" : "words", "词")}</span><span>{measure.characters} {say(measure.characters === 1 ? "character" : "characters", "字符")}</span>
          {measure.remaining != null ? <span className={measure.remaining < 0 ? "font-semibold text-amber" : "font-semibold text-teal-dark"}>{Math.abs(measure.remaining)} {input.unit === "characters" ? say(Math.abs(measure.remaining!) === 1 ? "character" : "characters", "字符") : say(Math.abs(measure.remaining!) === 1 ? "word" : "words", "词")} {measure.remaining < 0 ? say("over", "超出") : say("remaining", "可用")}</span> : null}
        </div>
        {plan.minimum != null && measure.total < plan.minimum && draft.trim() ? <p className="mt-1 text-sm text-amber">{say(`Add ${plan.minimum-measure.total} to reach the recorded lower end.`, `距离记录的最低长度还差 ${plan.minimum-measure.total}。`)}</p> : null}
        <p className="mt-1 text-xs text-ink-soft">{input.limitText ? `${say("Recorded or workspace limit", "记录或工作台限制")} · ${input.limitText}. ` : ""}{measure.perItem ? say("Check the limit separately for each field.", "请分别核对每个栏目的长度。") : say("Counts are estimates. Confirm them in the application form.", "字数和字符数为估计值，请以申请系统为准。")}</p>
      </div>
      {mentions.length ? <p className="notice notice-warn text-sm">{say("Review references to other schools in this draft", "核对草稿中提到的其他学校")} · {mentions.join(" · ")}. {say("These references may be intentional. Check them before submitting.", "这些引用可能有意为之，请在提交前检查。")}</p> : null}
      <EvidenceMap tasks={plan.evidence} language={zh ? "zh" : "en"} answers={evidence} onChange={(index, answer) => {setEvidence(old => old.map((value, i) => i === index ? answer : value));setMessage("");}} />
      <section>
        <h3 className="text-base font-semibold">{say("Draft an outline from your own evidence", "用自己的素材搭建提纲")}</h3>
        <p className="mt-1 text-xs text-ink-soft">{say("The suggested allocation is flexible. Adjust it to the question and your material.", "篇幅分配是参考，请按题意和自己的素材调整。")}</p>
        {plan.outline.map((part, i) => <label key={i} className="mt-3 block text-sm font-medium">
          <span className="flex flex-wrap justify-between gap-1"><span>{part.label[zh ? "zh" : "en"]}</span>{part.budget != null ? <span className="text-xs text-ink-soft">~{part.budget} {input.unit === "characters" ? say("characters", "字符") : say("words", "词")}</span> : null}</span>
          <textarea className="input mt-1 min-h-20 w-full font-normal" rows={3} maxLength={1500} value={answers[i]} placeholder={say("My own notes…", "我的真实素材…")} onChange={e => { setAnswers(old => old.map((value, index) => index === i ? e.target.value : value)); setMessage(""); }} />
        </label>)}
      </section>
      <WritingPractice draft={draft} language={zh ? "zh" : "en"} limit={input} />
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn btn-primary btn-sm" disabled={busy || (!latest && !answers.some(a => a.trim()) && !evidence.some(a => a.text.trim() || a.checked))} onClick={saveWorksheet}>{say("Save prompt worksheet", "保存逐题提纲")}</button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={download}>{say("Download worksheet", "下载练习表")}</button>
      </div>
      <p role="status" className="text-xs text-ink-soft">{message || say("Save your own notes to keep them with this essay. Evidence checks are saved with the worksheet.", "保存后提纲将保留在当前文书中。素材及勾选状态一同保存。")}</p>
    </div>
  </details>;
}
