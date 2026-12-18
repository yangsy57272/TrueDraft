import Link from "next/link";
import { getT } from "@/i18n/server";
import { MODEL_ESSAYS } from "@/content/model-essays";
import { countWords } from "@/lib/wordcount";

export const metadata = { title: "Model essays" };
export default async function ModelEssaysPage({ searchParams }: { searchParams: Promise<{ track?: string }> }) {
  const { locale } = await getT();
  const zh = locale === "zh-CN";
  const say = (en: string, cn: string) => zh ? cn : en;
  const { track } = await searchParams;
  const models = MODEL_ESSAYS.filter(model => track === "personal" || track === "supplements" ? model.track === track : true);
  return <div className="container-page py-10">
    <Link href="/writing-lab" className="text-sm">← {say("Writing lab", "写作实验室")}</Link>
    <h1 className="mt-3 text-4xl font-semibold">{say("Read model essays", "阅读示例文书")}</h1>
    <p className="mt-3 max-w-3xl text-ink-soft">{say("Read original fictional teaching essays and reveal annotations paragraph by paragraph. Study the writing decisions and use the linked exercises with your own experiences.", "阅读原创虚构教学文书，逐段展开讲解。学习作者如何安排素材，再用自己的经历完成相应练习。")}</p>
    <nav className="mt-6 flex flex-wrap gap-2" aria-label={say("Essay types", "文书类别")}>{[["", "All examples", "全部示例"], ["personal", "Personal statement", "主文书"], ["supplements", "Supplements", "补充文书"]].map(([v,en,cn]) => <Link key={v} href={v ? `/model-essays?track=${v}` : "/model-essays"} className={`btn ${track === v || (!track && !v) ? "btn-primary" : "btn-secondary"}`}>{say(en,cn)}</Link>)}</nav>
    <div className="mt-7 grid gap-6 xl:grid-cols-2">{models.map(model => <article key={model.id} className="card min-w-0 p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-2"><p className="badge badge-neutral">{model.track === "personal" ? say("Personal statement", "主文书") : say("Supplement", "补充文书")}</p><span className="text-sm text-ink-soft">{countWords(model.notes.map(p=>p.text).join(" "))} {say("words", "词")}</span></div>
      <h2 className="mt-3 text-2xl font-semibold">{zh ? model.titleZh : model.title}</h2>
      <p lang="en" className="mt-2 text-sm text-ink-soft">{model.prompt}</p>
      <div className="mt-5 space-y-4">{model.notes.map((p,index) => <div key={index}><p lang="en" className="leading-7">{p.text}</p><details className="mt-2 rounded-lg bg-teal-soft/50 p-3 text-sm"><summary className="cursor-pointer font-semibold">{say("Why this paragraph works", "段落写法讲解")}</summary><p className="mt-1">{zh ? p.zh : p.en}</p></details></div>)}</div>
      <Link href={`/writing-lab/${model.lesson}`} className="btn btn-secondary mt-5">{say("Try the related exercise", "开始对应练习")} →</Link>
    </article>)}</div>
  </div>;
}
