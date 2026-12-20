"use client";
import { useState } from "react";
import { EvidenceMap, WritingPractice, type EvidenceAnswer } from "./WritingPractice";
import type { PublicSchool } from "@/content/supplement-catalog";
import { buildCoachingPlan, measureDraft } from "@/lib/supplement-coaching";
import { isStructuredSupplementTask } from "@/lib/supplements";
import { classifyPrompt, PROMPT_TYPES, PROMPT_TYPE_COPY } from "@/lib/essay-reuse";

const keyOf = (school: PublicSchool) => school.unitid ?? school.slug ?? school.directoryName;
const statusCopy = {
  confirmed: ["Recorded prompts", "已收录题目"],
  none: ["No general supplement recorded", "无通用补充题记录"],
  portal: ["Check the application portal", "请在申请系统核实"],
  coming_soon: ["Requirements pending", "要求待确认"],
};

export function SupplementExplorer({ schools, cycle, initialLanguage = "en", web = false }: {
  schools: PublicSchool[]; cycle: string; initialLanguage?: "en" | "zh"; web?: boolean;
}) {
  const [language, setLanguage] = useState(initialLanguage);
  const [query, setQuery] = useState("");
  const [coverage, setCoverage] = useState("all");
  const [topic, setTopic] = useState("all");
  const [selected, setSelected] = useState("");
  const [order, setOrder] = useState<number | null>(null);
  const zh = language === "zh";
  const say = (en: string, cn: string) => zh ? cn : en;
  const records = schools.filter(school => {
    const matchesName = [school.directoryName, school.sheetName, school.nameZh, school.slug].some(value => value?.toLowerCase().includes(query.trim().toLowerCase()));
    const matchesCoverage = coverage === "all" || (coverage === "unknown" ? school.status === "portal" || school.status === "coming_soon" : school.status === coverage);
    return matchesName && matchesCoverage && (topic === "all" || school.prompts.some(prompt => classifyPrompt(prompt.prompt, prompt) === topic));
  });
  const school = records.find(record => keyOf(record) === selected) ?? records[0];
  const prompts = school?.prompts.filter(p => topic === "all" || classifyPrompt(p.prompt, p) === topic) ?? [];
  const current = prompts.find(prompt => prompt.order === order) ?? prompts[0];
  const name = (s: PublicSchool) => zh && s.nameZh ? s.nameZh : s.directoryName;
  const confirmed = schools.filter(s => s.status === "confirmed").length;
  const count = schools.reduce((sum, s) => sum + s.prompts.length, 0);

  return <div className="supp-explorer" lang={zh ? "zh-CN" : "en"}>
    <header className="supp-top"><div><a href={web ? "./" : "/"}>TrueDraft</a> · <a href={web ? "./writing.html" : "/writing-lab"}>{say("Writing lab", "写作实验室")}</a></div><button type="button" onClick={() => setLanguage(zh ? "en" : "zh")}>{say("简体中文", "English")}</button></header>
    <section className="supp-hero"><h1>{say("School prompt library", "各校文书题库")}</h1><p>{say("Explore recorded application questions, break them down into your own evidence and test your draft length.", "查询已收录的申请题目，将每道题拆成自己的素材与提纲，并检查草稿长度。")}</p><p className="supp-muted">{cycle} · {schools.length} {say("schools tracked", "所学校已追踪")} · {confirmed} {say("with recorded tasks", "所已收录题目")} · {count} {say("task entries", "条题目与任务")}. {say("Some entries apply only to particular programmes or routes. Verify the current form.", "部分题目仅适用于特定专业或申请途径，请核对当前正式申请系统。")}</p><a className="supp-button" href={web ? "https://github.com/yangsy57272/TrueDraft/releases/latest" : "/essays/schools"}>{web ? say("Download TrueDraft", "下载 TrueDraft") : say("My school writing plan", "我的选校文书计划")}</a></section>
    <section className="supp-filters" aria-label={say("Prompt search filters", "题库筛选")}>
      <label>{say("Search schools", "搜索学校")}<input type="search" value={query} onChange={e => { setQuery(e.target.value); setOrder(null); }} placeholder={say("School name", "学校名称")} /></label>
      <label>{say("Coverage", "收录状态")}<select value={coverage} onChange={e => { setCoverage(e.target.value); setOrder(null); }}><option value="all">{say("All", "全部")}</option><option value="confirmed">{say("Recorded prompts", "已收录题目")}</option><option value="unknown">{say("Needs checking", "待核实")}</option><option value="none">{say("No general supplement recorded", "无通用补充题记录")}</option></select></label>
      <label>{say("Prompt theme", "题目主题")}<select value={topic} onChange={e => { setTopic(e.target.value); setOrder(null); }}><option value="all">{say("All themes", "所有主题")}</option>{PROMPT_TYPES.map(type => <option key={type} value={type}>{PROMPT_TYPE_COPY[type][zh ? "zh" : "en"]}</option>)}</select></label>
    </section>
    {school ? <div className="supp-columns">
      <aside className="supp-panel"><h2>{say("Choose a school", "选择学校")} ({records.length})</h2><label className="supp-select-label">{say("School", "学校")}<select size={Math.min(10, Math.max(2, records.length))} value={keyOf(school)} onChange={e => { setSelected(e.target.value); setOrder(null); }}>{records.map(record => <option value={keyOf(record)} key={keyOf(record)}>{name(record)} · {record.prompts.length || "—"}</option>)}</select></label><p className="supp-muted">{say("Choose a school to see its writing tasks, source and guidance.", "选择学校后即可查看题目、来源和辅导。")}</p></aside>
      <section className="supp-panel" aria-label={say("Selected school", "已选学校")}><h2>{name(school)}</h2>{zh && school.nameZh ? <p className="supp-muted">{school.directoryName}</p> : null}<p className="supp-muted">{statusCopy[school.status][zh ? 1 : 0]}{school.verification ? ` · ${say("Checked", "核查日期")} ${school.verification.checkedAt}` : ""}</p>
        {school.verification?.note ? <p className="supp-muted" lang="en">{school.verification.note}</p> : <p className="supp-muted">{say("Compiled reference — confirm wording on the official site.", "汇编参考，请在官方页面核实原文。")}</p>}
        <p>{school.sourceUrl ? <a href={school.sourceUrl} target="_blank" rel="noopener noreferrer">{say("Official source", "官方来源")} ↗</a> : null}{school.verification?.referenceUrl ? <> · <a href={school.verification.referenceUrl} target="_blank" rel="noopener noreferrer">{say("Current-cycle external report (verify in application)", "本季外部题目记录（请在申请系统核对）")} ↗</a></> : null}{school.guideUrl ? <> · <a href={school.guideUrl} target="_blank" rel="noopener noreferrer">{say("External guide", "外部辅导指南")} ↗</a></> : null}</p>
        {prompts.length && current ? <><label>{say("Choose a prompt", "选择题目")}<select value={current.order} onChange={e => setOrder(Number(e.target.value))}>{prompts.map(p => <option key={p.order} value={p.order}>#{p.order} · {p.prompt.slice(0, 85)}{p.prompt.length > 85 ? "…" : ""}</option>)}</select></label><PublicWorksheet key={`${keyOf(school)}:${current.order}`} prompt={current} school={school.directoryName} language={language} sourceUrl={current.sourceUrl ?? school.sourceUrl} referenceUrl={school.verification?.referenceUrl} /></> : <p>{say("Check the official application for current or programme-specific writing requirements.", "请通过官方申请系统核实当前及特定专业的文书要求。")}</p>}
      </section>
    </div> : <p className="supp-panel" role="status">{say("No schools match these filters.", "没有符合筛选条件的学校。")}</p>}
  </div>;
}

function PublicWorksheet({ prompt, school, language, sourceUrl, referenceUrl }: { prompt: PublicSchool["prompts"][number]; school: string; language: "en" | "zh"; sourceUrl?: string | null; referenceUrl?: string }) {
  const zh = language === "zh";
  const say = (en: string, cn: string) => zh ? cn : en;
  const plan = buildCoachingPlan({ ...prompt, school });
  const structured = isStructuredSupplementTask(prompt);
  const [notes, setNotes] = useState(["", "", ""]);
  const [draft, setDraft] = useState("");
  const [evidence, setEvidence] = useState<EvidenceAnswer[]>(() => plan.evidence.map(() => ({ text: "", checked: false })));
  const measured = measureDraft(draft, prompt);
  function download() {
    const contents = [school, prompt.prompt, prompt.requirement ?? "", prompt.limitText ?? "", sourceUrl ?? "", referenceUrl ? `Current-cycle external report: ${referenceUrl}` : "", ...plan.outline.flatMap((part, i) => [part.label[language], notes[i]]), ...plan.evidence.flatMap((task, i) => [`${evidence[i].checked ? "[x]" : "[ ]"} ${task.excerpt}`, evidence[i].text]), draft].join("\n\n");
    const url = URL.createObjectURL(new Blob([contents], { type: "text/plain;charset=utf-8" }));
    const element = document.createElement("a");element.href = url;element.download = "truedraft-supplement-workbook.txt";element.click();setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return <div className="supp-worksheet">
    <div className="supp-prompt"><p className="supp-muted">{prompt.requirement ?? say("Check requirement", "核实题目要求")} · {prompt.limitText ?? say("Check limit", "核实字数")}{prompt.wording === "summary" ? ` · ${say("Task summary", "题目摘要")}` : ""}</p><p lang="en">{prompt.prompt}</p>{prompt.notes ? <p lang="en" className="supp-muted">{prompt.notes}</p> : null}{prompt.sourceUrl ? <a href={prompt.sourceUrl} target="_blank" rel="noopener noreferrer">{say("Official task source", "此题官方来源")} ↗</a> : null}</div>
    {structured ? <p className="supp-muted">{say("This is a structured application task; confirm its actual fields or submission format. You can use the worksheet to prepare your notes.", "此项为结构化申请任务，请核对正式栏目或提交格式。可使用练习表准备笔记。")}</p> : null}
    <h3>{plan.label[language]}</h3>{plan.details ? <p>{plan.details[language]}</p> : null}
    <EvidenceMap tasks={plan.evidence} language={language} answers={evidence} onChange={(index, answer) => setEvidence(old => old.map((value, i) => i === index ? answer : value))} />
    <h3>{say("Your outline", "我的提纲")}</h3><p className="supp-muted">{say("Use your own evidence. Approximate budgets are flexible.", "使用自己的真实素材。建议篇幅可灵活调整。")}</p>
    {plan.outline.map((part, i) => <label key={i}>{part.label[language]} {part.budget!=null ? <span className="supp-muted">(~{part.budget} {prompt.unit === "characters" ? say("characters", "字符") : say("words", "词")})</span> : null}<textarea rows={3} maxLength={1500} value={notes[i]} onChange={e => setNotes(old => old.map((v,j) => i===j ? e.target.value : v))}/></label>)}
    {!structured ? <><label>{say("Try a draft", "试写草稿")}<textarea rows={6} maxLength={20000} value={draft} onChange={e => setDraft(e.target.value)}/></label>
    <p className="supp-count" aria-live="polite">{measured.words} {say(measured.words === 1 ? "word" : "words", "词")} · {measured.characters} {say(measured.characters === 1 ? "character" : "characters", "字符")}{measured.remaining != null ? ` · ${Math.abs(measured.remaining)} ${prompt.unit === "characters" ? say(Math.abs(measured.remaining) === 1 ? "character" : "characters", "字符") : say(Math.abs(measured.remaining) === 1 ? "word" : "words", "词")} ${measured.remaining < 0 ? say("over", "超出") : say("remaining", "可用")}` : ""}</p></> : null}
    {!structured && plan.minimum != null && measured.total < plan.minimum && draft.trim() ? <p className="supp-muted">{say(`Add ${plan.minimum-measured.total} to reach the recorded lower end.`, `距离记录的最低长度还差 ${plan.minimum-measured.total}。`)}</p> : null}
    <p className="supp-muted">{measured.perItem ? say("Check each field separately. ", "请分别核查每个栏目。") : ""}{say("Counts are estimates. Work stays on this page until you download it. Changing prompts, reloading or closing clears the worksheet.", "字数为估计值。下载前内容仅保留在本页。切换题目、刷新或关闭会清除练习。")}</p>
    {!structured ? <WritingPractice draft={draft} language={language} limit={prompt} /> : null}
    <button className="supp-button" onClick={download}>{say("Download my worksheet", "下载我的练习表")}</button>
  </div>;
}
