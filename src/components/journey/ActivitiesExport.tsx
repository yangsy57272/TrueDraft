"use client";
import Link from "next/link";
import { useState } from "react";
import { useI18n } from "@/i18n/client";
import type { StudentProfile } from "@/lib/planning";
import { COMMON_APP, UC, commonAppExport, commonAppText, ucExport, ucasExport, type Issue } from "@/lib/activities-export";

type Format = "common_app" | "uc" | "ucas";
const ISSUE: Record<Issue, [string, string]> = {
  missing_role: ["Add your position or role", "填写职位或角色"],
  missing_organization: ["Add the organization name", "填写组织名称"],
  missing_description: ["Add a description", "填写活动描述"],
  missing_grades: ["Choose the grades you took part", "选择参与的年级"],
  missing_hours: ["Add hours per week", "填写每周小时数"],
  missing_weeks: ["Add weeks per year", "填写每年周数"],
  choose_subtype: ["Pick the exact type in the portal", "在申请系统中选择具体类型"],
  too_long: ["Over the character limit — shorten it", "超出字数限制，请缩短"],
  missing_level: ["Set the level of recognition", "设置获奖级别"],
};

export function ActivitiesExport({ profile }: { profile: Pick<StudentProfile, "activities" | "honors"> }) {
  const { locale } = useI18n();
  const zh = locale === "zh-CN";
  const say = (en: string, cn: string) => (zh ? cn : en);
  const [format, setFormat] = useState<Format>("common_app");
  const [status, setStatus] = useState("");
  const ca = commonAppExport(profile);
  const uc = ucExport(profile);
  const ucas = ucasExport(profile);

  const copy = (text: string, what: string) =>
    navigator.clipboard?.writeText(text).then(() => setStatus(`${say("Copied", "已复制")}: ${what}`), () => setStatus(say("Couldn’t copy — select the text instead.", "无法复制，请手动选择文本。")));
  const field = (label: string, value: string, limit?: number) => (
    <div className="flex flex-wrap items-start justify-between gap-2 py-1">
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold uppercase tracking-wide text-ink-soft">{label}{limit ? ` · ${value.length}/${limit}` : ""}</p>
        <p className={`break-words text-sm ${limit && value.length > limit ? "text-[#be123c]" : ""}`}>{value || <span className="text-ink-faint">—</span>}</p>
      </div>
      {value ? <button type="button" className="btn btn-ghost btn-sm" onClick={() => copy(value, label)} aria-label={`${say("Copy", "复制")}: ${label}`}>{say("Copy", "复制")}</button> : null}
    </div>
  );
  const issues = (list: Issue[]) =>
    list.length ? <ul className="mt-2 flex flex-wrap gap-1">{list.map((i) => <li key={i} className={`badge ${i === "choose_subtype" ? "badge-neutral" : "badge-developing"}`}>{ISSUE[i][zh ? 1 : 0]}</li>)}</ul> : <p className="mt-2"><span className="badge badge-strong">{say("Ready to paste", "可以直接粘贴")}</span></p>;
  const grades = (g: number[]) => (g.length ? g.map((x) => (zh ? `${x} 年级` : `Grade ${x}`)).join(zh ? "、" : ", ") : "—");
  const tabs: [Format, string][] = [["common_app", "Common App"], ["uc", say("University of California", "加州大学 (UC)")], ["ucas", "UCAS"]];

  if (!profile.activities.length && !profile.honors.length) {
    return (
      <section className="card p-6">
        <h2 className="text-xl font-semibold">{say("No activities yet", "还没有活动")}</h2>
        <p className="mt-2">{say("Add activities and honors to your profile — or paste your CV and review what’s extracted — then come back to copy them into each application.", "先在档案中添加活动和奖项（也可粘贴简历并逐条确认），再回来把它们复制到各个申请系统。")}</p>
        <Link className="btn btn-primary mt-4" href="/profile">{say("Open my profile", "打开我的档案")}</Link>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      <div role="tablist" aria-label={say("Application platform", "申请平台")} className="flex flex-wrap gap-2">
        {tabs.map(([key, label]) => <button key={key} role="tab" type="button" aria-selected={format === key} className={`btn btn-sm ${format === key ? "btn-primary" : "btn-secondary"}`} onClick={() => setFormat(key)}>{label}</button>)}
      </div>
      <p role="status" aria-live="polite" className="text-sm">{status}</p>

      {format === "common_app" ? (
        <div className="space-y-4" role="tabpanel" aria-label="Common App">
          <p className="notice text-sm">{say(`Common App takes up to ${COMMON_APP.activities} activities and ${COMMON_APP.honors} honors, most important first. Your profile order is used — reorder activities there. Limits: position ${COMMON_APP.position}, organization ${COMMON_APP.organization}, description ${COMMON_APP.description} characters.`, `Common App 最多填写 ${COMMON_APP.activities} 项活动和 ${COMMON_APP.honors} 项荣誉，按重要性排序。这里沿用你档案中的顺序（请在档案中调整）。字数限制：职位 ${COMMON_APP.position}、组织 ${COMMON_APP.organization}、描述 ${COMMON_APP.description} 个字符。`)}</p>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => copy(commonAppText(ca), "Common App")}>{say("Copy everything as text", "复制全部文本")}</button>
          {ca.overflowActivities.length ? <p className="notice notice-error text-sm">{say("Won’t fit in Common App (choose your top 10):", "Common App 放不下（请选出最重要的 10 项）：")} {ca.overflowActivities.join(zh ? "、" : ", ")}</p> : null}
          <ol className="grid gap-4 lg:grid-cols-2">
            {ca.activities.map((a, i) => (
              <li key={a.id} className="card min-w-0 p-4">
                <p className="text-sm font-semibold text-ink-soft">{say("Activity", "活动")} {i + 1} · {a.chooseType ?? a.type}</p>
                {field(say("Position / leadership", "职位／领导角色"), a.position, COMMON_APP.position)}
                {field(say("Organization", "组织名称"), a.organization, COMMON_APP.organization)}
                {field(say("Description", "活动描述"), a.description, COMMON_APP.description)}
                <p className="mt-1 text-sm">{grades(a.grades)} · {a.hoursPerWeek ?? "—"} {say("h/week", "小时/周")} · {a.weeksPerYear ?? "—"} {say("weeks/year", "周/年")}</p>
                {issues(a.issues)}
              </li>
            ))}
          </ol>
          {ca.honors.length ? (
            <>
              <h2 className="text-xl font-semibold">{say("Honors", "荣誉")}</h2>
              {ca.overflowHonors.length ? <p className="notice notice-error text-sm">{say("Won’t fit (5 honors maximum):", "放不下（最多 5 项荣誉）：")} {ca.overflowHonors.join(zh ? "、" : ", ")}</p> : null}
              <ol className="grid gap-4 lg:grid-cols-2">
                {ca.honors.map((h, i) => (
                  <li key={h.id} className="card min-w-0 p-4">
                    <p className="text-sm font-semibold text-ink-soft">{say("Honor", "荣誉")} {i + 1}</p>
                    {field(say("Title", "名称"), h.title, COMMON_APP.honorTitle)}
                    <p className="mt-1 text-sm">{grades(h.grades)} · {h.level ?? say("Level not set", "未设置级别")}</p>
                    {issues(h.issues)}
                  </li>
                ))}
              </ol>
            </>
          ) : null}
        </div>
      ) : null}

      {format === "uc" ? (
        <div className="space-y-4" role="tabpanel" aria-label="UC">
          <p className="notice text-sm">{say(`The UC application lists activities and awards together — up to ${UC.entries} entries, with descriptions up to ${UC.description} characters. Categories below are suggestions; choose the closest one in the UC application and check its field limits there.`, `UC 申请把活动和奖项放在同一个列表中，最多 ${UC.entries} 项，描述最多 ${UC.description} 个字符。下面的类别仅为建议，请在 UC 申请中选择最接近的一项，并以其字数限制为准。`)}</p>
          {uc.overflow.length ? <p className="notice notice-error text-sm">{say("Won’t fit (20 entries maximum):", "放不下（最多 20 项）：")} {uc.overflow.join(zh ? "、" : ", ")}</p> : null}
          <ol className="grid gap-4 lg:grid-cols-2">
            {uc.entries.map((e, i) => (
              <li key={e.id} className="card min-w-0 p-4">
                <p className="text-sm font-semibold text-ink-soft">{i + 1} · {e.category}</p>
                {field(say("Name", "名称"), e.name)}
                {field(say("Description", "描述"), e.description, UC.description)}
                <p className="mt-1 text-sm">{grades(e.grades)}{e.hoursPerWeek != null ? ` · ${e.hoursPerWeek} ${say("h/week", "小时/周")} · ${e.weeksPerYear ?? "—"} ${say("weeks/year", "周/年")}` : ""}</p>
                {issues(e.issues)}
              </li>
            ))}
          </ol>
        </div>
      ) : null}

      {format === "ucas" ? (
        <div className="space-y-4" role="tabpanel" aria-label="UCAS">
          <p className="notice text-sm">{say("UCAS has no activities list. From 2026 entry, the personal statement asks three questions. Use your activities as raw material for questions 2 and 3 — write about what each taught you about your subject, not a list.", "UCAS 没有活动列表。自 2026 年入学起，个人陈述分为三个问题。把活动当作第 2、3 题的素材——写它们让你对专业有了什么认识，而不是罗列。")}</p>
          {[
            [say("Question 2 — How have your qualifications and studies helped you prepare for this course?", "第 2 题：你的学业和资质如何帮助你为这门课程做准备？"), ucas.studies],
            [say("Question 3 — What else have you done to prepare outside of education, and why are these experiences useful?", "第 3 题：在学业之外你还做了哪些准备？这些经历为什么有用？"), ucas.beyond],
          ].map(([title, items]) => (
            <section key={title as string} className="card p-4">
              <h2 className="font-semibold">{title as string}</h2>
              {(items as string[]).length ? <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{(items as string[]).map((x) => <li key={x}>{x}</li>)}</ul> : <p className="mt-2 text-sm text-ink-soft">{say("Nothing in your profile fits here yet.", "档案中暂时没有适合这里的内容。")}</p>}
            </section>
          ))}
          <Link className="btn btn-secondary btn-sm" href="/essays/new?type=ucas">{say("Start my UCAS statement", "开始写 UCAS 个人陈述")}</Link>
        </div>
      ) : null}
    </div>
  );
}
