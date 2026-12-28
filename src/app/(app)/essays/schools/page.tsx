import Link from "next/link";
import type { Metadata } from "next";
import { getT } from "@/i18n/server";
import { formatDate } from "@/i18n/translate";
import { requirePageUser } from "@/server/session";
import { listEntries } from "@/server/services/college-list";
import { listEssayPrompts } from "@/server/services/essays";
import { getSupplements, searchEssaySchools } from "@/server/services/supplements";
import { SUPPLEMENT_CYCLE, matchesSupplementPrompt } from "@/lib/supplements";
import { moduleForEssay } from "@/content/writing-lab";
import { classifyPrompt, PROMPT_TYPE_COPY } from "@/lib/essay-reuse";
import { materialPrompt, requiredPrompt } from "@/lib/application-schedule";
import { buildCoachingPlan } from "@/lib/supplement-coaching";
import { ExportSchoolPlan } from "@/components/essays/SchoolPromptTools";
import { AddEssaySchool, RemoveEssaySchool } from "@/components/essays/SchoolSelection";

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getT();
  return { title: locale === "zh-CN" ? "选校与补充文书" : "Schools & supplements" };
}

type Query = { q?: string; page?: string; school?: string; coverage?: string; tasks?: string };

export default async function EssaySchoolsPage({ searchParams }: { searchParams: Promise<Query> }) {
  const user = await requirePageUser();
  const { t, locale } = await getT();
  const zh = locale === "zh-CN";
  const say = (en: string, cn: string) => zh ? cn : en;
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 160) : "";
  const page = Number(sp.page);
  const coverage = ["all", "confirmed", "unknown", "none"].includes(sp.coverage ?? "") ? sp.coverage! : "all";
  const taskFilter = ["all", "unstarted", "started", "submitted", "conditional"].includes(sp.tasks ?? "") ? sp.tasks! : "all";
  const [entries, essays, search] = await Promise.all([
    listEntries(user.id), listEssayPrompts(user.id), searchEssaySchools(q, Number.isSafeInteger(page) ? page : 1, coverage),
  ]);
  const selected = entries.find(e => e.id === sp.school) ?? entries[0];
  const currentYear = Number(SUPPLEMENT_CYCLE.split("-")[1]);
  const currentCycle = selected?.entryYear == null || selected.entryYear === currentYear;
  const supplements = selected?.schoolId && currentCycle ? await getSupplements(selected.schoolId) : null;
  const selectedEssays = entries.find(e => e.id === selected?.id)?.essays ?? [];
  const bySchool = new Map(entries.map(e => [e.schoolId, e]));
  const currentPrompts = supplements?.status === "confirmed" ? supplements.prompts : [];
  const matched = currentPrompts.map(prompt => ({
    prompt, drafts: selectedEssays.filter(e => essays.some(detail => detail.id === e.id && matchesSupplementPrompt(detail.promptText, prompt.prompt))),
  }));
  const unassigned = selectedEssays.filter(e => !matched.some(p => p.drafts.some(d => d.id === e.id)));
  const schoolName = (e: (typeof entries)[number]) => zh && e.schoolNameZh ? e.schoolNameZh : e.schoolName;
  const schoolHref = (id: string) => `/essays/schools?${new URLSearchParams({ school: id, q, coverage })}#school-work`;
  const searchHref = (p: number) => `/essays/schools?${new URLSearchParams({ q, coverage, page: String(p), ...(selected ? { school: selected.id } : {}) })}#school-search`;

  const filtered = matched.filter(({ prompt, drafts }) => taskFilter === "all" || (taskFilter === "unstarted" && !drafts.length) || (taskFilter === "started" && drafts.length > 0 && !drafts.some(d => d.status === "submitted")) || (taskFilter === "submitted" && drafts.some(d => d.status === "submitted")) || (taskFilter === "conditional" && !requiredPrompt(prompt)));
  const taskHref = (tasks: string) => `/essays/schools?${new URLSearchParams({ q, coverage, page: String(search.page), ...(selected ? { school: selected.id } : {}), tasks })}#school-work`;

  return (
    <div className="container-page py-8 sm:py-12">
      <Link href="/dashboard">← {say("My essays", "我的文书")}</Link>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold sm:text-4xl">{say("Schools & supplements", "选校与补充文书")}</h1>
          <p className="mt-2 max-w-2xl text-ink-soft">{say("Build your writing list, review each school's requirements and get coaching on individual prompts.", "建立你的选校清单，查看每所学校的文书要求，并针对每一道题开展写作辅导。")}</p>
        </div>
        <div className="flex flex-wrap gap-2">
        <Link className="btn btn-secondary" href="/supplement-library">{say("Browse prompt library", "浏览各校题库")}</Link>
        <Link className="btn btn-secondary" href="/essays/reuse">{say("Essay reuse planner", "文书复用规划")}</Link>
        </div>
      </div>
      <div className={`mt-7 grid items-start gap-6 ${selected ? "lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]" : "lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]"}`}>
        <aside className="min-w-0 space-y-5">
          {entries.length > 0 && <section className="card p-5" aria-labelledby="my-schools">
            <h2 id="my-schools" className="text-xl font-semibold">{say("My schools", "我的学校")} <span className="text-sm text-ink-soft">({entries.length})</span></h2>
            <ul className="mt-3 space-y-2">
              {entries.map(entry => <li key={entry.id}>
                <Link href={schoolHref(entry.id)} aria-current={selected?.id === entry.id ? "page" : undefined} className={`block rounded-lg border p-3 no-underline ${selected?.id === entry.id ? "border-teal bg-teal-soft/50" : "border-line hover:bg-paper-2"}`}>
                  <span className="block font-semibold text-ink">{schoolName(entry)}</span>
                  <span className="mt-1 block text-xs text-ink-soft">{entry.supplements?.status === "confirmed" && (entry.entryYear == null || entry.entryYear === currentYear) ? t("supplements.listCount", { count: entry.supplements.count }) : say("Requirements to check", "要求待核实")} · {entry.essays.length} {say("drafts", "篇文书")}</span>
                </Link>
              </li>)}
            </ul>
          </section>}
          <section className="card p-5 scroll-mt-6" id="school-search" aria-labelledby="find-schools">
            <h2 id="find-schools" className="text-xl font-semibold">{say("Find schools", "搜索学校")}</h2>
            {!selected && <p className="mt-2 text-sm text-ink-soft">{say("Search to add your first school.", "搜索并加入第一所学校。")}</p>}
            <form action="/essays/schools#school-search" className="mt-3 space-y-2">
              {selected ? <input type="hidden" name="school" value={selected.id} /> : null}
              <div className="flex gap-2"><input type="search" name="q" defaultValue={q} className="input min-w-0 flex-1" aria-label={say("School name", "学校名称")} placeholder={say("English or Chinese name", "中英文校名")} maxLength={160} />
              <button className="btn btn-primary shrink-0 whitespace-nowrap">{say("Search", "搜索")}</button></div>
              <label className="block text-xs font-medium text-ink-soft">{say("Prompt coverage", "题库覆盖状态")}<select name="coverage" className="input mt-1 w-full" defaultValue={coverage}><option value="all">{say("All schools", "所有学校")}</option><option value="confirmed">{say("Recorded prompts", "已有题目")}</option><option value="unknown">{say("Requirements to check", "要求待核实")}</option><option value="none">{say("No general supplement recorded", "无通用补充题记录")}</option></select></label>
            </form>
            <p className="mt-3 text-xs text-ink-soft">{search.total} {say("matching schools", "所匹配学校")} · {say("Recorded prompts first", "优先显示已收录题目的学校")}</p>
            <ul className={`mt-2 grid gap-x-5 ${selected ? "" : "sm:grid-cols-2"}`}>
              {search.results.map(s => <li key={s.id} className="flex min-w-0 flex-wrap items-center justify-between gap-2 border-b border-line py-3">
                <div className="min-w-0 flex-1">
                  <p className="break-words text-sm font-semibold">{zh && s.nameZh ? s.nameZh : s.name}</p>
                  {zh && s.nameZh ? <p className="text-xs text-ink-soft">{s.name}</p> : null}
                  <p className="mt-1 text-xs text-ink-soft">{s.status === "confirmed" ? t("supplements.listCount", { count: s.count }) : say("Check requirements", "核实题目要求")}</p>
                </div>
                {bySchool.has(s.id) ? <Link className="btn btn-ghost btn-sm" href={schoolHref(bySchool.get(s.id)!.id)}>{say("View", "查看")}</Link> : <AddEssaySchool schoolId={s.id} />}
              </li>)}
            </ul>
            {!search.total ? <p className="py-3 text-sm text-ink-soft">{say("No matching directory school. Add the school manually below.", "未找到匹配学校，可在下方手动添加。")}</p> : null}
            {search.pages > 1 ? <div className="mt-3 flex items-center justify-between gap-2 text-sm">
              {search.page > 1 ? <Link href={searchHref(search.page - 1)}>{say("Previous", "上一页")}</Link> : <span />}
              <span>{search.page} / {search.pages}</span>
              {search.page < search.pages ? <Link href={searchHref(search.page + 1)}>{say("Next", "下一页")}</Link> : <span />}
            </div> : null}
            <AddEssaySchool />
          </section>
        </aside>
        <section id="school-work" className="min-w-0 space-y-4 scroll-mt-6" aria-label={say("School writing plan", "学校文书计划")}>
          {selected ? <>
            <div className="card p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-semibold">{schoolName(selected)}</h2>
                  {zh && selected.schoolNameZh ? <p className="text-sm text-ink-soft">{selected.schoolName}</p> : null}
                  <p className="mt-2 text-sm text-ink-soft">{say("Application cycle", "申请季")} {currentCycle ? SUPPLEMENT_CYCLE : selected.entryYear}</p>
                </div>
                <RemoveEssaySchool id={selected.id} name={schoolName(selected)} />
              </div>
              {currentPrompts.length ? <div className="mt-4 grid grid-cols-3 divide-x divide-line rounded-xl bg-paper-2 py-3 text-center">
                {[[currentPrompts.length, say("Recorded tasks", "已收录题目")], [matched.filter(p => p.drafts.length).length, say("Started", "已开始")], [matched.filter(p => p.drafts.some(d => d.status === "submitted")).length, say("Marked submitted", "标记已提交")]].map(([n, label]) => <div key={label} className="px-1"><p className="text-2xl font-semibold tabular-nums">{n}</p><p className="text-xs text-ink-soft">{label}</p></div>)}
              </div> : null}
              <p className="mt-4 text-sm text-ink-soft">{say("Confirm the live wording, required choices and programme-specific tasks in your application before drafting.", "写作前请在正式申请系统核对题目原文、选答数量及专业特定要求。")}</p>
              {supplements?.verification ? <p className="mt-2 text-xs text-ink-soft">{t("supplements.checked", { date: supplements.verification.checkedAt })} · {supplements.verification.note}</p> : null}
              {supplements?.listUpdated ? <p className="mt-2 text-xs text-ink-soft">{t("supplements.source", { date: formatDate(new Date(`${supplements.listUpdated}T12:00:00Z`), locale) })}</p> : null}
              <div className="mt-3 flex flex-wrap gap-3 text-sm">
                {supplements?.sourceUrl ? <a href={supplements.sourceUrl} target="_blank" rel="noopener noreferrer">{t("supplements.officialPage")} ↗</a> : null}
                {supplements?.verification?.referenceUrl ? <a href={supplements.verification.referenceUrl} target="_blank" rel="noopener noreferrer">{say("Current-cycle external report (verify in application)", "本季外部题目记录（请在申请系统核对）")} ↗</a> : null}
                {supplements?.guideUrl ? <a href={supplements.guideUrl} target="_blank" rel="noopener noreferrer">{t("supplements.externalGuide")} ↗</a> : null}
                {selected.schoolSlug ? <Link href={`/schools/${selected.schoolSlug}/research`}>{say("Research this school", "研究这所学校")}</Link> : null}
              </div>
            </div>
            {currentPrompts.length ? <>
              <div className="flex flex-wrap justify-between items-center gap-2 pt-2"><h2 className="text-xl font-semibold">{t("supplements.title", { cycle: SUPPLEMENT_CYCLE })}</h2><ExportSchoolPlan name={schoolName(selected)} cycle={SUPPLEMENT_CYCLE} sourceUrl={supplements?.sourceUrl ?? null} verification={supplements?.verification} tasks={matched.map(({prompt, drafts}) => ({...prompt, drafts: drafts.map(({title,status})=>({title,status}))}))} /></div>
              <nav aria-label={say("Filter writing tasks", "筛选写作任务")} className="flex flex-wrap gap-2 text-sm">{[["all",say("All tasks","全部")],["unstarted",say("Not started","未开始")],["started",say("In progress","进行中")],["submitted",say("Submitted","已提交")],["conditional",say("Choice / conditional","选答或特定条件")]].map(([key,label]) => <Link key={key} href={taskHref(key)} aria-current={taskFilter===key?"page":undefined} className={`btn btn-sm ${taskFilter===key?"btn-primary":"btn-secondary"}`}>{label}</Link>)}</nav>
              {!filtered.length ? <p className="card p-4 text-sm text-ink-soft">{say("No tasks match this filter.", "没有符合此筛选条件的题目。")}</p> : null}
              {filtered.map(({ prompt: p, drafts }) => {
                const type = classifyPrompt(p.prompt, p);
                const guidance = PROMPT_TYPE_COPY[type];
                const material = materialPrompt(p);
                const plan = buildCoachingPlan({ ...p, school: selected.schoolName });
                const createHref = `/essays/new?supp=${encodeURIComponent(selected.schoolSlug!)}&n=${p.order}&coach=1`;
                return <article key={p.order} className="card p-5 sm:p-6">
                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    <h3 className="font-semibold">#{p.order} · {material ? say("Writing material", "写作材料") : zh ? guidance.zh : guidance.en}</h3>
                    {p.requirement ? <span className={requiredPrompt(p) ? "badge badge-strong" : "badge badge-neutral"}>{p.requirement}</span> : null}
                    {p.limitText ? <span className="badge badge-neutral">{p.limitText}</span> : null}
                  </div>
                  {p.wording === "summary" ? <p className="mt-3 text-xs font-medium text-amber">{t("supplements.summary")}</p> : null}
                  <p className="mt-3 whitespace-pre-line break-words" lang="en">{p.prompt}</p>
                  {p.notes ? <p className="mt-2 text-sm text-ink-soft" lang="en">{p.notes}</p> : null}
                  {p.sourceUrl ? <a href={p.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-sm">{say("Official source for this task", "此题官方来源")} ↗</a> : null}
                  {material ? <p className="notice mt-4 text-sm">{say("Review the required submission format in the official portal.", "请在官方申请系统核对材料提交格式。")}</p> : <div className="mt-4 rounded-xl bg-teal-soft/50 p-4 text-sm">
                    <p className="font-semibold text-teal-dark">{say("Coaching starting point", "写作辅导切入点")}</p>
                    <p className="mt-1">{plan.details ? plan.details[zh?"zh":"en"] : zh ? guidance.tipZh : guidance.tipEn}</p>
                    <details className="mt-3"><summary className="cursor-pointer font-semibold">{say("Plan this answer", "规划这道题")}</summary>
                    <ol className="mt-2 space-y-2">{plan.outline.map((part,i)=><li key={i} className="flex flex-wrap justify-between gap-1"><span>{i+1}. {part.label[zh?"zh":"en"]}</span>{part.budget!=null?<span className="text-xs text-ink-soft">~{part.budget} {plan.unit==="characters"?say("characters","字符"):say("words","词")}</span>:null}</li>)}</ol>
                    <ul className="mt-3 space-y-2">{plan.evidence.map(task => <li key={task.id} className="text-xs"><p lang="en" className="font-medium">{task.excerpt}</p>{task.prompts.map((item,i) => <p className="mt-1" key={i}>{item.evidence[zh?"zh":"en"]}</p>)}</li>)}</ul>
                    </details><Link className="mt-2 inline-block" href={`/writing-lab/${moduleForEssay({applicationType:"supplemental",prompt:p.prompt,wordLimit:p.unit==="words"?p.limit:null,characterLimit:p.unit==="characters"?p.limit:null})}`}>{say("Try an exercise for this prompt", "练习这类题目")} →</Link>
                  </div>}
                  {drafts.length ? <ul className="mt-4 space-y-2">
                    {drafts.map(d => <li key={d.id} className="flex flex-wrap items-center gap-2 text-sm">
                      <Link href={`/essays/${d.id}`} className="font-semibold">{d.title}</Link>
                      <span className="badge badge-neutral">{t(`status.${d.status}` as never)}</span>
                      <span className="text-ink-soft">{d.draftWordCount}{d.wordLimit ? ` / ${d.wordLimit}` : ""} {say("words", "词")}</span>
                      <Link className="btn btn-secondary btn-sm" href={`/essays/${d.id}?coach=1`}>{say("Open coaching", "继续辅导")}</Link>
                    </li>)}
                  </ul> : !material ? <Link className="btn btn-primary mt-4" href={createHref}>{say("Start essay & coaching", "开始写作与辅导")}</Link> : null}
                </article>;
              })}
            </> : <div className="card p-5">
              <h3 className="text-lg font-semibold">{say("Supplement requirements", "补充文书要求")}</h3>
              <p className="mt-2 text-sm text-ink-soft">{supplements ? t(`supplements.status.${supplements.status}` as never) : t("supplements.notImported")}</p>
            </div>}
            <div className="card p-5">
              <h3 className="text-lg font-semibold">{say("Other writing tasks", "其他文书任务")}</h3>
              {unassigned.length ? <ul className="mt-2 space-y-2 text-sm">{unassigned.map(d => <li key={d.id}><Link href={`/essays/${d.id}`}>{d.title}</Link> · {t(`status.${d.status}` as never)} · <Link href={`/essays/${d.id}?coach=1`}>{say("Coaching", "辅导")}</Link></li>)}</ul> : null}
              <p className="mt-2 text-sm text-ink-soft">{say("Add a programme-specific or portal-only prompt using the actual wording.", "可根据真实题目原文，添加专业特定题目或仅在申请系统显示的题目。")}</p>
              <Link className="btn btn-secondary mt-3" href={`/essays/new?listEntry=${selected.id}&coach=1`}>{say("+ Add my own prompt", "+ 添加自定义题目")}</Link>
            </div>
          </> : <div className="card border-t-4 border-t-teal bg-teal-soft/30 p-5 sm:p-6">
            <h2 className="text-2xl font-semibold">{say("Your school writing plan starts here", "从这里开始你的学校文书计划")}</h2>
            <p className="mt-3 text-ink-soft">{say("Add schools to see their recorded supplemental prompts, limits and coaching options. You can also start a shared personal statement at any time.", "加入学校后，即可查看已收录的补充文书题目、字数要求和辅导。你也可以随时开始写通用主文书。")}</p>
            <Link href="/essays/new?type=personal_statement&coach=1" className="btn btn-primary mt-5">{say("Start my personal statement", "开始我的主文书")}</Link>
          </div>}
        </section>
      </div>
    </div>
  );
}
