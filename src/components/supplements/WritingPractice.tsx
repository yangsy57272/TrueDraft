"use client";

import { useEffect, useState } from "react";
import { countCharacters, countWords } from "@/lib/wordcount";
import { promptEvidence } from "@/lib/prompt-evidence";
import type { WritingLimit } from "@/lib/supplement-coaching";

type Language = "en" | "zh";
export type EvidenceAnswer = { text: string; checked: boolean };
export function EvidenceMap({ tasks, language, answers, onChange }: {
  tasks: ReturnType<typeof promptEvidence>; language: Language;
  answers: EvidenceAnswer[]; onChange: (index: number, answer: EvidenceAnswer) => void;
}) {
  const zh = language === "zh";
  const say = (en: string, cn: string) => zh ? cn : en;
  return <section>
    <h3 className="font-semibold">{say("Evidence map", "逐题素材地图")}</h3>
    <p className="text-sm supp-muted">{say("Collect your own evidence for each part of the question. Mark it when you can locate an answer in the draft.", "为题目各部分准备真实素材，在草稿中找到对应回答后勾选。")}</p>
    <p className="text-sm supp-muted">{answers.filter(answer => answer.checked).length}/{tasks.length} {say("marked covered", "项已手动确认")}</p>
    {tasks.map((task, index) => <fieldset className="mt-3 rounded-lg border border-line p-3 min-w-0" key={task.id}>
      <legend className="text-sm font-semibold">{say("Task", "任务")} {task.id}</legend>
      <p lang="en" className="text-sm break-words">{task.excerpt}</p>
      <ul className="mt-2 list-disc pl-5 text-sm">{task.prompts.map((question, i) => <li className="mb-2" key={i}>{question.evidence[language]} <span className="supp-muted text-ink-soft">{question.review[language]}</span></li>)}</ul>
      <label className="block text-sm">{say("My evidence", "我的素材")} {task.id}
        <textarea rows={3} maxLength={1500} className="input mt-1 w-full" value={answers[index]?.text ?? ""} onChange={event => onChange(index, { ...answers[index], text: event.target.value })} />
      </label>
      <label className="supp-check mt-2 flex items-center gap-2 text-sm"><input type="checkbox" checked={answers[index]?.checked ?? false} onChange={event => onChange(index, { ...answers[index], checked: event.target.checked })} />{say("Covered in my draft", "已在草稿中回应")} {task.id}</label>
    </fieldset>)}
  </section>;
}

export function WritingPractice({ draft, language, limit }: { draft: string; language: Language; limit: WritingLimit }) {
  const zh = language === "zh";
  const say = (en: string, cn: string) => zh ? cn : en;
  const [minutes, setMinutes] = useState(5);
  const [remaining, setRemaining] = useState(300);
  const [deadline, setDeadline] = useState<number | null>(null);
  useEffect(() => {
    if (deadline === null) return;
    const tick = () => {
      const seconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setRemaining(seconds);
      if (seconds === 0) setDeadline(null);
    };
    const timer = window.setInterval(tick, 250);
    return () => window.clearInterval(timer);
  }, [deadline]);
  const paragraphs = draft.split(/\n\s*\n/).map(text => text.trim()).filter(Boolean);
  const perItem = /\beach\b|\bper (?:word|item|response)\b/i.test(limit.limitText ?? "");
  const items = perItem ? draft.split(/\r?\n/).map(text => text.trim()).filter(Boolean) : paragraphs;
  return <div className="rounded-lg border border-line p-3 mt-3 space-y-2">
    <h3 className="font-semibold">{say("Timed writing practice", "限时写作练习")}</h3>
    <label className="text-sm block">{say("Session length", "练习时长")}
      <select className="input ml-2" value={minutes} disabled={deadline !== null} onChange={event => {const value = Number(event.target.value); setMinutes(value);setRemaining(value * 60);}}>
        {[5, 10, 20].map(value => <option key={value} value={value}>{value} {say("minutes", "分钟")}</option>)}
      </select>
    </label>
    <p className="text-lg tabular-nums font-semibold" role="timer">{Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, "0")}</p>
    <div className="flex flex-wrap gap-2">
      <button type="button" className="btn btn-secondary btn-sm" disabled={remaining === 0} onClick={() => {
        if (deadline !== null) { setRemaining(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));setDeadline(null); }
        else setDeadline(Date.now() + remaining * 1000);
      }}>{deadline === null ? say("Start / resume", "开始 / 继续") : say("Pause", "暂停")}</button>
      <button type="button" className="btn btn-secondary btn-sm" onClick={() => {setDeadline(null);setRemaining(minutes * 60);}}>{say("Reset timer", "重置计时")}</button>
    </div>
    {remaining === 0 ? <p role="status">{say("Time's up. Review the evidence you wrote.", "时间到。回顾刚才写下的素材。")}</p> : null}
    <h3 className="font-semibold">{perItem ? say("Field-by-field check", "逐栏字数核对") : say("Reverse outline", "草稿段落回查")}</h3>
    <p className="text-sm supp-muted">{perItem ? say("Put one field on each line to compare its length to the recorded limit.", "每行输入一项，逐项对照记录的限额。") : say("Separate paragraphs with blank lines. For each, ask which part of the prompt it answers and what evidence it contributes.", "段落之间空一行。逐段检查回应了哪部分题目、提供了什么素材。")}</p>
    {items.length ? <ol className="list-decimal pl-5 text-sm space-y-1">{items.map((text, index) => {
      const words = countWords(text);
      const characters = countCharacters(text);
      const total = limit.unit === "characters" ? characters : words;
      const over = perItem && limit.limit != null && total > limit.limit;
      return <li key={index} className="break-words"><strong>{words} {say("words", "词")} · {characters} {say("characters", "字符")}</strong>{over ? <span className="text-amber"> · {total - limit.limit!} {say("over", "超出")}</span> : null}<p>{text.slice(0, 100)}{text.length > 100 ? "…" : ""}</p></li>;
    })}</ol> : <p className="text-sm supp-muted">{say("Your draft will appear here as you write.", "写作后会在这里显示草稿。")}</p>}
  </div>;
}
