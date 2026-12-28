"use client";
import Link from "next/link";
import { TodayPlan } from "./TodayPlan";
import { useState } from "react";
import { useI18n } from "@/i18n/client";
import { apiFetch } from "@/lib/api-client";
import { applicationHubSnapshot, buildApplicationHub, type ApplicationStage, type HubData } from "@/lib/application-hub";
import { dayInZone, type PlanTask, type PlanWarning } from "@/lib/application-schedule";
import type { Recommender } from "@/lib/planning";
import { recommenderTasks } from "@/lib/recommenders";
import { taskText } from "./RecommendersPlanner";

const kinds: Record<string, string> = { verify: "核实要求", research: "学校与专业研究", brainstorm: "整理素材", draft: "起草文书", revise: "修改文书", review: "最终检查", materials: "准备申请材料", deadline: "处理专项截止事项", submit: "检查并自行提交" };
const warnings: Record<PlanWarning["kind"], [string, string]> = {
  missing_deadline: ["Confirm the application deadline", "确认申请截止日期"], past_deadline: ["Check a deadline that has passed", "核查已过去的截止日期"], prompt_selection: ["Choose the applicable supplement options", "选择适用的补充题选项"], unknown_prompts: ["Verify this cycle’s prompts in the portal", "在申请系统核实本季题目"], capacity: ["Some work is scheduled after its target", "部分工作安排晚于建议目标"], horizon: ["Some work has no time slot", "部分工作尚无可用时段"], clock_change: ["Review daylight-saving time changes", "核查夏令时变化"], deadline_details: ["Confirm the deadline’s time and time zone", "确认截止时刻与时区"], statement_selection: ["Confirm which shared statement to use", "确认使用哪篇通用文书"], official_conflict: ["Resolve conflicting deadline information", "核实冲突的截止信息"], time_lead: ["Allow time for outside providers", "为外部材料办理预留时间"],
};
export function ApplicationHub({ initial, generatedAt, recommenders = [] }: { initial: HubData; generatedAt: string; recommenders?: Recommender[] }) {
  const { locale, t } = useI18n(); const zh = locale === "zh-CN";
  const [data, setData] = useState(initial); const [asOf, setAsOf] = useState(generatedAt);
  const [stage, setStage] = useState<ApplicationStage | "all">("all"); const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false); const [notice, setNotice] = useState(""); const [error, setError] = useState("");
  const hub = buildApplicationHub(data, new Date(asOf));
  const say = (en: string, cn: string) => zh ? cn : en;
  const schoolHref = (id: string) => `/my-list#${id}`;
  const taskName = (task: PlanTask) => {
    const item = data.schools.find(s => s.id === task.entryId)?.checklist.find(c => task.id === task.entryId + ":check:" + c.id);
    if (item) return say("Prepare", "准备申请材料") + " · " + (item.key ? t(("list.checklistItems." + item.key) as never) : item.label ?? task.title);
    if (task.kind === "deadline" && task.deadline) return say("Prepare", "处理专项截止事项") + " · " + (task.deadline.label || t(("list.deadlineTypes." + task.deadline.type) as never));
    return zh ? (kinds[task.kind] ?? task.kind) + (task.title.includes("Supplement #") ? " · 补充题 #" + task.title.split("Supplement #")[1] : task.kind === "materials" ? " · " + task.title : "") : task.title;
  };
  async function refresh() {
    const res = await apiFetch<HubData>("/api/schedule");
    if (res.ok) { setData({ schools: res.data.schools, plan: res.data.plan }); setAsOf(new Date().toISOString()); return true; }
    setError(t(`errors.${res.code}` as never)); return false;
  }
  async function change(url: string, body: object, optimistic?: HubData) {
    const previous = data;
    if (optimistic) setData(optimistic);
    setBusy(true); setError(""); setNotice("");
    const res = await apiFetch<unknown>(url, { method: "PATCH", body });
    if (!res.ok) { if (optimistic) setData(previous); setError(t(`errors.${res.code}` as never)); }
    else if (await refresh()) setNotice(say("Progress saved. Your plan has been recalculated.", "进度已保存，时间表已重新计算。"));
    setBusy(false);
  }
  async function reload() { setBusy(true); setError(""); setNotice(""); if (await refresh()) setNotice(say("Updated from your saved application data.", "已按保存的申请资料更新。")); setBusy(false); }
  function download() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(applicationHubSnapshot(data, new Date(asOf)), null, 2)], { type: "application/json" }));
    const a = document.createElement("a"); a.href = url; a.download = `truedraft-application-checklist-${asOf.slice(0, 10)}.json`; a.click(); URL.revokeObjectURL(url);
    setNotice(say("Checklist downloaded. It includes all saved schools, not just this filter. Review it before sharing; no essay bodies or private school notes are included.", "已下载全部选校清单（不限当前筛选）。分享前请检查；不包含文书正文或私人学校备注。"));
  }
  const visibleSchools = hub.schools.filter(s => (stage === "all" || s.stage === stage) && `${s.name} ${s.major ?? ""} ${s.country}`.toLowerCase().includes(query.toLowerCase().trim()));
  const urgent = hub.deadlines.filter(d => d.urgency !== "later");
  const missingDeadlineCount = new Set(data.plan.warnings.filter(warning => warning.kind === "missing_deadline").map(warning => warning.entryId)).size;
  const recTasks = recommenderTasks(recommenders, data.schools, dayInZone(new Date(asOf), data.plan.timeZone));
  const recommenderSection = <section className="card p-5" aria-labelledby="hub-recs"><h2 id="hub-recs" className="text-xl font-semibold">{say("Recommendation letters", "推荐信")}</h2>
    {recTasks.length ? <ul className="mt-3 divide-y divide-line">{recTasks.slice(0, 5).map(task => <li key={task.id} className="py-3"><p className="break-words font-semibold">{taskText(task, zh)}</p><p className="text-sm">{task.late ? say("Late — do it now", "已偏晚，请尽快") + " · " : ""}{say("Suggested by", "建议完成")} {task.targetDate} · {task.schools.join(zh ? "、" : ", ")}</p></li>)}</ul>
      : <p className="mt-2 text-sm">{recommenders.length ? say("No letter tasks right now.", "目前没有推荐信待办。") : say("Add the teachers or counselor who will write for you to get reminders to ask, follow up and say thank you.", "添加为你写推荐信的老师或升学顾问，就能收到请求、跟进和致谢提醒。")}</p>}
    <Link className="mt-3 inline-block" href="/my-list/recommenders">{say("Manage recommenders →", "管理推荐人 →")}</Link></section>;
  const stageName = (s: ApplicationStage) => say({ preparing: "Preparing", follow_up: "After submission", closed: "Closed" }[s], { preparing: "准备中", follow_up: "提交后跟进", closed: "已结束" }[s]);
  return <div className="container-page space-y-4 py-8 sm:py-10 application-hub">
    <header><Link href="/my-list">← {say("My college list", "我的选校清单")}</Link><h1 className="mt-3 text-3xl font-semibold">{say("Application action centre", "申请行动中心")}</h1><p className="mt-2 max-w-3xl text-ink-soft">{say("Your next steps across every application system: chosen schools, current writing progress, materials and follow-ups in one place.", "把各申请体系的选校、文书进度、材料和提交后跟进集中起来，明确下一步。")}</p>
      <p className="mt-2 text-sm">{say("Snapshot", "资料快照")} · {new Date(asOf).toLocaleString(locale, { timeZone: data.plan.timeZone })} · {data.plan.timeZone}</p>
      <nav aria-label={say("Application tools", "申请工具")} className="mt-3 flex flex-wrap gap-2 print:hidden">
        <Link className="btn btn-primary" href="/my-list/plan">{say("Daily plan & calendar", "日常计划与日历")}</Link>
        <Link className="btn btn-secondary" href="/my-list/resources">{say("Budget & workload", "预算与时间投入")}</Link>
        <Link className="btn btn-secondary" href="/my-list/deadlines">{say("Edit deadlines", "编辑截止日期")}</Link>
        <Link className="btn btn-secondary" href="/my-list/recommenders">{say("Recommendation letters", "推荐信")}</Link>
        <Link className="btn btn-secondary" href="/essays/reuse">{say("Essay reuse planner", "文书复用规划")}</Link>
      </nav>
      <div className="mt-2 flex flex-wrap gap-1 border-t border-line pt-1 print:hidden" role="group" aria-label={say("Checklist actions", "清单操作")}>
        <button className="btn btn-ghost btn-sm" disabled={busy} onClick={reload}>{say("Refresh", "刷新")}</button>
        <button className="btn btn-ghost btn-sm" onClick={download}>{say("Download checklist", "下载清单")}</button>
        <button className="btn btn-ghost btn-sm" onClick={() => window.print()}>{say("Print / save PDF", "打印／保存 PDF")}</button>
      </div>
    </header>
    <p className="notice">{say("A planning checklist, not a submission or receipt certificate. Marking work complete never submits an application. Requirements vary by school, programme and year; verify the portal. Checklists are student-maintained and may include items that do not apply. Work times are estimates. No AI call is needed.", "这是计划清单，不是提交或收件证明。勾选完成不会提交申请。要求因学校、专业和年份而异，请核对申请系统。清单由学生维护，可能包含不适用事项；工作时长仅为估计。无需调用 AI。")}</p>
    <p role="status" aria-live="polite" className={notice ? "notice notice-info" : "sr-only"}>{notice}</p>{error && <p role="alert" className="notice notice-error">{error}</p>}
    {!hub.schools.length ? <section className="card p-6"><h2 className="text-xl font-semibold">{say("Start with your college list", "先建立选校清单")}</h2><p className="my-3">{say("Add a school and select your round, entry year and programme. Your tasks and deadline gaps will appear here.", "添加学校并选择轮次、入学年份和专业后，这里会显示任务及待核实的日期。")}</p><Link className="btn btn-primary" href="/schools/recommended">{say("Explore recommended schools", "查看推荐学校")}</Link></section> : <>
      {missingDeadlineCount > 0 && <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber/30 bg-amber-soft px-4 py-3 text-sm">
        <p className="font-medium">{say(`Application deadlines need confirmation for ${missingDeadlineCount} ${missingDeadlineCount === 1 ? "school" : "schools"}.`, `${missingDeadlineCount} 所学校的申请截止日期仍待确认。`)}</p>
        <Link className="font-semibold" href="#hub-confirm">{say("Review missing dates →", "核实缺失日期 →")}</Link>
      </div>}
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { label: say("Schools being prepared", "准备中的学校"), value: hub.schools.filter(s => s.stage === "preparing").length, style: "border-t-teal text-teal-dark" },
          { label: say("Recorded deadlines: overdue / today / 7 days", "已记录截止：已过期／今天／7天内"), value: urgent.length, style: "border-t-amber text-amber" },
          { label: say("Work without a time slot (estimated minutes)", "未排入时段的工作（预计分钟）"), value: hub.unscheduledMinutes, style: "border-t-sage text-sage" },
        ].map(({ label, value, style }) => (
          <div className={`card border-t-4 p-5 ${style}`} key={label}>
            <p className="text-sm text-ink-soft">{label}</p>
            <p className="mt-2 text-3xl font-semibold tabular-nums">{value}</p>
          </div>
        ))}
      </div>
      <TodayPlan data={data} zh={zh} taskName={taskName} />
      <section className="card p-5" aria-labelledby="hub-next"><h2 id="hub-next" className="text-xl font-semibold">{say("What to do next", "下一步做什么")}</h2><p className="mt-2 text-sm text-ink-soft">{say("Up to 8 unfinished tasks, ordered by suggested work date. These targets are not university deadlines; confirm missing requirements first. Shared statements appear once in the plan.", "按建议工作日期显示最多8项未完成任务。这些目标日期不是学校截止日期；请先核实缺失要求。通用文书在计划中只安排一次。")}</p>
        {hub.nextActions.length ? <ol className="mt-4 divide-y divide-line">{hub.nextActions.map(task => <li key={task.id} className="flex flex-wrap items-center justify-between gap-3 py-4"><div className="min-w-0 flex-1"><p className="break-words font-semibold">{task.school} · {taskName(task)}</p><p className="text-sm">{say("Suggested work target", "建议工作目标")} {task.targetDate} · {task.minutes} {say("estimated min", "预计分钟")} {task.source === "planning_horizon" ? say("· no confirmed application date", "· 无已确认的申请日期") : ""}</p><Link href={task.href}>{say("Open task →", "打开任务 →")}</Link></div><button disabled={busy} className="btn btn-secondary print:hidden" aria-label={`${say("Mark done", "标记完成")}: ${task.school} · ${taskName(task)}`} onClick={() => change("/api/schedule", { taskId: task.id, done: true })}>{say("Mark done", "标记完成")}</button></li>)}</ol> : <p className="mt-3">{say("No unfinished preparation tasks in this plan. Review the portal follow-ups and missing-information section below; this does not certify an application as complete.", "当前计划没有未完成的准备任务。仍请检查下方提交后事项和待核实资料；这不代表申请已完整。")}</p>}
        <Link className="mt-3 inline-block" href="/my-list/plan">{say("View all tasks / undo completion →", "查看全部任务／撤销完成 →")}</Link>
      </section>
      {recommenderSection}
      <section className="card p-5"><h2 className="text-xl font-semibold">{say("Deadline watch", "截止事项提醒")}</h2><p className="mt-2 text-sm">{say("Submitted applications keep their open supporting-material, aid and interview dates here. Application dates are hidden after submission. Missing times are shown as date-only, with no precise countdown.", "提交申请后，未完成的材料、资助及面试等日期继续显示；申请提交日期不再重复提醒。缺失时刻的日期只作日期级提示，不作精确倒计时。")}</p>
        {hub.deadlines.length ? <ul className="mt-3 space-y-3">{hub.deadlines.map(item => <li key={`${item.entryId}:${item.deadline.id}`} className="rounded-lg border border-line p-3"><p className="break-words font-semibold">{item.school} · {item.deadline.label || t(`list.deadlineTypes.${item.deadline.type}` as never)}</p><p>{item.deadline.date} · {item.deadline.time ?? say("Time not confirmed", "时刻未确认")} · {item.deadline.timeZone === "local" ? `${say("Your selected zone", "所选时区")} (${data.plan.timeZone})` : item.deadline.timeZone}</p><p className="text-sm">{say({ overdue: "Past date / time — verify the portal", today: "Due date is today — check closing time", soon: "Within 7 days", later: "Later" }[item.urgency], { overdue: "日期／时刻已过，请核查申请系统", today: "日期为今天，请核对关闭时刻", soon: "7天内", later: "之后" }[item.urgency])} · {item.deadline.provenance?.kind === "official_catalog" ? say("Official catalogue reference", "官方目录参考") : say("Student-entered date; verify source", "学生填写日期，请核实来源")}</p><p className="break-words text-xs text-ink-soft">{say("Source", "来源")}: {item.deadline.source || say("Not supplied", "未提供")}</p><Link href={schoolHref(item.entryId)}>{say("Review / update →", "核查／更新 →")}</Link></li>)}</ul> : <p className="mt-3">{say("No open dates recorded. An empty list does not mean there are no deadlines.", "没有已记录的待办日期。列表为空不代表没有截止要求。")}</p>}
      </section>
      <section id="hub-confirm" className="card scroll-mt-6 p-5"><h2 className="text-xl font-semibold">{say("Information to confirm", "待核实资料")}</h2>{data.plan.warnings.length ? <ul className="mt-3 space-y-3">{data.plan.warnings.map((warning, i) => <li key={`${warning.entryId}:${warning.kind}:${i}`}><p className="font-semibold">{data.schools.find(s => s.id === warning.entryId)?.name ?? say("Your plan", "整体计划")} · {warnings[warning.kind][zh ? 1 : 0]}</p>{!zh && <p className="text-sm">{warning.detail}</p>}<Link href="/my-list/plan">{say("Review in the plan →", "到时间表核查 →")}</Link></li>)}</ul> : <p className="mt-3">{say("No planner warnings detected. Confirm school-specific requirements and portal receipt separately.", "计划未发现警告，仍需单独核查学校要求和材料收件状态。")}</p>}</section>
      <section aria-labelledby="hub-schools"><h2 id="hub-schools" className="text-xl font-semibold">{say("School checklists & follow-ups", "学校清单与提交后跟进")}</h2><p className="mt-2 text-sm">{say("After submitting, check your confirmation receipt, activate the applicant portal and verify materials received. Record extra actions using the school’s custom checklist and deadlines. Do not store portal passwords here.", "提交后请保存回执、激活申请者账号，并核对材料是否收到。可在学校的自定义清单和截止事项中添加跟进任务；请勿存储申请系统密码。")}</p><div className="my-4 flex flex-wrap gap-4 print:hidden"><label className="field-label">{say("Search schools or programmes", "搜索学校或专业")}<input className="input mt-1 w-full" value={query} onChange={e => setQuery(e.target.value)} /></label><label className="field-label">{say("Application stage", "申请阶段")}<select className="input mt-1 w-full" value={stage} onChange={e => setStage(e.target.value as typeof stage)}><option value="all">{say("All stages", "全部阶段")}</option>{(["preparing", "follow_up", "closed"] as const).map(s => <option value={s} key={s}>{stageName(s)}</option>)}</select></label></div>
        <p className="mb-3 text-sm">{say("Visible schools", "显示学校")}: {visibleSchools.length} / {hub.schools.length}. {say("Printed school cards follow this filter; the overview and download include all schools.", "打印的学校卡片使用当前筛选；概览和下载包含全部学校。")}</p>
        {!visibleSchools.length && <p className="notice">{say("No schools match this filter.", "没有符合当前筛选的学校。")}</p>}
        <div className="grid gap-4 lg:grid-cols-2">{visibleSchools.map(s => <article className="card min-w-0 p-5" key={s.id}><h3 className="break-words text-xl font-semibold">{s.name}</h3><p className="mt-1 text-sm">{s.country || say("System not recorded", "申请体系未记录")} · {stageName(s.stage)} · {t(`list.statuses.${s.status}` as never)}</p><p className="mt-2 break-words">{s.major || say("Programme not recorded", "专业未记录")} · {s.entryYear ?? say("Entry year not recorded", "入学年份未记录")} · {t(`list.rounds.${s.round}` as never)}</p><p className="mt-2 text-sm">{s.completedItems}/{s.checklist.length} {say("checklist items marked handled", "项清单已标记处理")} · {s.openTasks} {say("unfinished plan tasks", "项计划任务未完成")}</p>
          <ul className="my-3 space-y-2">{s.checklist.map(c => <li key={c.id}><label className="flex items-start gap-2"><input type="checkbox" className="mt-1" disabled={busy || s.stage === "closed"} checked={c.done} onChange={e => change(`/api/list/${s.id}/checklist/${c.id}`, { done: e.target.checked }, { ...data, schools: data.schools.map(school => school.id === s.id ? { ...school, checklist: school.checklist.map(item => item.id === c.id ? { ...item, done: e.target.checked } : item) } : school) })} /><span className="min-w-0 break-words">{c.key ? t(`list.checklistItems.${c.key}` as never) : c.label}</span></label></li>)}</ul>
          <Link href={schoolHref(s.id)}>{say("Edit checklist, application status & dates →", "编辑清单、申请状态与日期 →")}</Link>{s.slug && <p className="mt-2"><Link href={`/schools/${s.slug}`}>{say("School research & supplements →", "学校研究与补充文书 →")}</Link></p>}
        </article>)}</div>
      </section>
    </>}
    <footer className="text-sm text-ink-soft">{say("Check the platform’s own instructions", "核对申请平台的官方说明")}: <a href="https://www.commonapp.org/apply/first-year-students/" target="_blank" rel="noreferrer">Common App</a> · <a href="https://www.ucas.com/applying/after-you-apply" target="_blank" rel="noreferrer">UCAS</a>. {say("Other systems: use each institution’s official applicant portal. No automatic submissions or provider messages are sent.", "其他体系请使用学校官方申请入口。本工具不会自动提交申请或发送消息。")}</footer>
    <style>{`@media print { body:has(.application-hub) header:not(.application-hub header), body:has(.application-hub) footer:not(.application-hub footer) { display:none!important; } .application-hub { max-width:none!important; padding:0!important; } .application-hub .card { break-inside:avoid; box-shadow:none; } .application-hub a { color:inherit; } }`}</style>
  </div>;
}
