import Link from "next/link";
import type { Metadata } from "next";
import { getT } from "@/i18n/server";
import { requirePageUser } from "@/server/session";
import { getApplicationSchedule } from "@/server/services/application-schedule";
import { listEssayPrompts } from "@/server/services/essays";
import { planReuse, PROMPT_TYPE_COPY, type ReusePrompt } from "@/lib/essay-reuse";

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getT();
  return { title: locale === "zh-CN" ? "文书复用规划" : "Essay reuse planner", robots: { index: false } };
}

const LAST = new Set(["quick_take", "additional_info", "other"]);

export default async function EssayReusePage() {
  const user = await requirePageUser();
  const { locale } = await getT();
  const zh = locale === "zh-CN";
  const say = (en: string, cn: string) => (zh ? cn : en);
  const [schedule, essays] = await Promise.all([getApplicationSchedule(user.id), listEssayPrompts(user.id)]);
  const prompts: ReusePrompt[] = schedule.schools.flatMap((s) => s.prompts.map((p) => ({ entryId: s.id, school: s.name, slug: s.slug, order: p.order, prompt: p.prompt, requirement: p.requirement, limit: p.limit, unit: p.unit, limitText: p.limitText })));
  const plan = planReuse(prompts, essays);
  const groups = [...plan.groups].sort((a, b) => Number(LAST.has(a.type)) - Number(LAST.has(b.type)) || b.prompts.length - a.prompts.length);
  const missing = schedule.schools.filter((s) => !s.prompts.length);

  return (
    <div className="container-page py-10">
      <Link href="/dashboard">← {say("Your essays", "我的文书")}</Link>
      <h1 className="mt-3 text-3xl font-semibold">{say("Essay reuse planner", "文书复用规划")}</h1>
      <p className="mt-2 max-w-3xl text-ink-soft">{say("Many supplements ask for the same kind of story. Here your schools’ prompts are grouped by what they ask, so you can write one strong core draft and adapt it — instead of starting every prompt from zero.", "很多补充文书其实在问同一类故事。这里把你选校的题目按类型分组，你可以先写一篇扎实的核心稿，再按各校题目改写，而不是每道题都从零开始。")}</p>
      <p className="notice mt-4 text-sm">{say("Groups are a planning hint from keyword rules, not a reading of each prompt. Always answer the exact question, respect each word limit, and never reuse a “Why us?” answer without school-specific research. Confirm prompts in the application portal.", "分组依据关键词规则，仅供规划参考，并非逐题判断。请始终回答各校的具体问题、遵守字数要求；“为什么选我们”类文书必须针对每所学校单独研究，不能照搬。请在申请系统中核对题目。")}</p>

      {!prompts.length ? (
        <section className="card mt-6 p-6">
          <h2 className="text-xl font-semibold">{say("No supplement prompts yet", "还没有补充文书题目")}</h2>
          <p className="mt-2">{say("Add schools to your list. Prompts appear for colleges whose 2026–27 supplements TrueDraft has recorded.", "先把学校加入选校清单。TrueDraft 已收录 2026–27 补充文书的学校会显示题目。")}</p>
          <div className="mt-4 flex flex-wrap gap-2"><Link className="btn btn-primary" href="/schools/recommended">{say("Find schools", "查找学校")}</Link><Link className="btn btn-secondary" href="/my-list">{say("My college list", "我的选校清单")}</Link></div>
        </section>
      ) : (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {[
              [say("Supplement prompts on your list", "清单中的补充文书题目"), plan.total],
              [say("Prompts that can start from a shared core draft", "可从共用核心稿出发的题目"), plan.reusable],
              [say("Core drafts to write (at most)", "最多需要写的核心稿"), plan.coreDrafts],
            ].map(([label, value]) => <div key={String(label)} className="card p-5"><p className="text-sm text-ink-soft">{label}</p><p className="mt-2 text-3xl font-semibold">{value}</p></div>)}
          </div>
          {missing.length ? <p className="mt-3 text-sm text-ink-soft">{say("No recorded prompts for", "以下学校暂无已收录题目")}: {missing.map((s) => s.name).join(zh ? "、" : ", ")}. {say("Check their portals directly.", "请直接查看其申请系统。")}</p> : null}

          <div className="mt-8 space-y-6">
            {groups.map((g) => {
              const copy = PROMPT_TYPE_COPY[g.type];
              return (
                <section key={g.type} className="card p-5" aria-labelledby={`grp-${g.type}`}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 id={`grp-${g.type}`} className="text-xl font-semibold">{zh ? copy.zh : copy.en}</h2>
                    <p className="text-sm text-ink-soft">
                      {g.prompts.length} {say("prompts", "道题")} · {g.schools} {say("schools", "所学校")}
                      {g.coreWords && g.reusable ? ` · ${say("core draft", "核心稿")} ≈ ${g.coreWords} ${say("words", "词")}` : ""}
                    </p>
                  </div>
                  <p className="mt-2 text-sm">{zh ? copy.tipZh : copy.tipEn}</p>
                  {g.essays.length ? (
                    <div className="mt-3 rounded-lg bg-[#ede9fe] p-3 text-sm">
                      <p className="font-semibold">{say("Drafts you could adapt", "可以改写的已有文稿")}</p>
                      <ul className="mt-1 space-y-1">{g.essays.map((e) => <li key={e.id}><Link href={`/essays/${e.id}`}>{e.title}</Link> <span className="text-ink-soft">· {e.draftWordCount} {say("words", "词")}</span></li>)}</ul>
                    </div>
                  ) : null}
                  <ol className="mt-4 divide-y divide-line">
                    {g.prompts.map((p) => (
                      <li key={`${p.entryId}:${p.order}`} className="py-3">
                        <p className="text-sm font-semibold">
                          {p.slug ? <Link href={`/schools/${p.slug}#supplements`}>{p.school}</Link> : p.school} · #{p.order}
                          {p.limitText ? <span className="badge badge-strong ml-2">{p.limitText}</span> : null}
                          {p.requirement ? <span className="badge badge-neutral ml-2">{p.requirement}</span> : null}
                        </p>
                        <p className="mt-1 whitespace-pre-line text-sm">{p.prompt.length > 320 ? `${p.prompt.slice(0, 317)}…` : p.prompt}</p>
                        {p.slug ? (
                          <div className="mt-2 flex flex-wrap gap-2">
                            <Link className="btn btn-secondary btn-sm" href={`/essays/new?supp=${encodeURIComponent(p.slug)}&n=${p.order}`}>{say("Start this essay", "开始写这篇")}</Link>
                            {g.essays.slice(0, 2).map((e) => <Link key={e.id} className="btn btn-ghost btn-sm" href={`/essays/new?supp=${encodeURIComponent(p.slug!)}&n=${p.order}&from=${e.id}`}>{say("Start from", "以此为底稿")}: {e.title.length > 32 ? `${e.title.slice(0, 31)}…` : e.title}</Link>)}
                          </div>
                        ) : null}
                      </li>
                    ))}
                  </ol>
                </section>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
