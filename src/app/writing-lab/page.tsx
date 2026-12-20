import Link from "next/link";
import { getT } from "@/i18n/server";
import { getCurrentUser } from "@/server/session";
import { LAB_MODULES, labCopy } from "@/content/writing-lab";

export const metadata = { title: "Writing lab" };
export default async function WritingLabPage({ searchParams }: { searchParams: Promise<{ track?: string; q?: string }> }) {
  const [{ locale }, user, params] = await Promise.all([getT(), getCurrentUser(), searchParams]);
  const zh = locale === "zh-CN";
  const say = (en: string, cn: string) => zh ? cn : en;
  const track = params.track === "personal" || params.track === "supplements" ? params.track : "";
  const q = typeof params.q === "string" ? params.q.trim().slice(0,120) : "";
  const modules = LAB_MODULES.filter(m => (!track || m.track === track || m.track === "all") && (!q || `${m.id} ${m.en.title} ${m.zh.title} ${m.en.intro} ${m.zh.intro}`.toLowerCase().includes(q.toLowerCase())));
  return <div className="container-page py-9 sm:py-12">
    <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
      <section className="card paper-lines p-6 sm:p-9"><h1 className="text-4xl font-semibold">{say("Writing lab", "写作实验室")}</h1><p className="mt-3 max-w-xl text-lg text-ink-soft">{say("Learn by doing. Work through real writing decisions for your personal statement and supplements, from material to final review.", "通过实践学习，从素材到最终校对，逐步完成主文书和补充文书的真实写作任务。")}</p><div className="mt-5 flex flex-wrap gap-2"><Link className="btn btn-primary" href="/writing-lab/story">{say("Start with your stories", "从个人素材开始")}</Link><Link className="btn btn-secondary" href="/supplement-library">{say("School prompt library", "各校文书题库")}</Link><Link className="btn btn-secondary" href="/model-essays">{say("Read model essays", "阅读示例文书")}</Link></div></section>
      <section className="card p-6"><h2 className="text-xl font-semibold">{say("Your writing workspace", "个人写作工作台")}</h2><p className="mt-2 text-sm text-ink-soft">{say("The exercises are free to use. Keep your own material and connect it to essays in your personal workspace.", "练习可免费使用。进入个人工作台后可以保存素材，并用于具体文书。")}</p><div className="mt-4 flex flex-wrap gap-2"><Link href={user ? "/essays/materials" : "/sign-in?intent=lab"} className="btn btn-primary btn-sm">{say("My material & references", "我的素材与资料")}</Link><Link href={user ? "/dashboard" : "/sign-in?intent=essay"} className="btn btn-secondary btn-sm">{say("My essays", "我的文书")}</Link></div></section>
    </div>
    <div className="mt-8 flex flex-wrap items-end justify-between gap-3"><nav className="flex flex-wrap gap-2" aria-label={say("Filter writing exercises", "筛选写作练习")}>{[["", "All", "全部"], ["personal", "Personal statement", "主文书"], ["supplements", "Supplements", "补充文书"]].map(([v,en,cn]) => <Link key={v} href={v ? `/writing-lab?track=${v}` : "/writing-lab"} className={`btn ${track === v ? "btn-primary" : "btn-secondary"}`}>{say(en,cn)}</Link>)}</nav><form action="/writing-lab" className="flex gap-2">{track ? <input type="hidden" name="track" value={track}/>:null}<input className="input min-w-0" name="q" defaultValue={q} type="search" aria-label={say("Find an exercise", "搜索练习")} placeholder={say("Find an exercise", "搜索练习")} maxLength={120}/><button className="btn btn-secondary">{say("Search", "搜索")}</button></form></div>
    <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{modules.map(m => {const copy=labCopy(m,locale);return <Link key={m.id} href={`/writing-lab/${m.id}`} className="card flex flex-col p-5 text-ink no-underline hover:border-teal"><span className="text-xs font-semibold text-teal-dark">{m.track === "all" ? say("All essay types", "所有文书") : m.track === "personal" ? say("Personal statement", "主文书") : say("Supplement", "补充文书")} · {m.minutes} {say("min", "分钟")}</span><h2 className="mt-2 text-xl font-semibold">{copy.title}</h2><p className="mt-2 flex-1 text-sm text-ink-soft">{copy.intro}</p><span className="mt-4 text-sm font-semibold text-teal-dark">{say("Practice", "开始练习")} →</span></Link>})}</div>
    {!modules.length ? <p className="notice mt-6">{say("No matching exercises. Try a different search.", "未找到匹配练习，请更换搜索词。")}</p> : null}
  </div>;
}
