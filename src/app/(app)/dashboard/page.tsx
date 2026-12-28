import Link from "next/link";
import type { Metadata } from "next";
import { getT } from "@/i18n/server";
import { formatDate } from "@/i18n/translate";
import { requirePageUser } from "@/server/session";
import { listEssays } from "@/server/services/essays";
import { countWritingMaterials } from "@/server/services/writing-material";
import { purgeExpiredEssays } from "@/server/services/account";
import { isEssayEdition } from "@/config/edition";
import { EssayActions } from "./EssayActions";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("dashboard.title") };
}

export default async function DashboardPage({searchParams}: {searchParams: Promise<{track?:string;q?:string}>}) {
  const user = await requirePageUser();
  const { t, messages, locale } = await getT();
  await purgeExpiredEssays({ userId: user.id });
  const [essays, materialCount] = await Promise.all([listEssays(user.id), countWritingMaterials(user.id)]);
  const essayEdition = isEssayEdition();
  const params=await searchParams;
  const track=params.track==="personal"||params.track==="supplements"?params.track:"";
  const q=typeof params.q==="string"?params.q.trim().slice(0,120):"";
  const visible=essays.filter(e=>(!track||(track==="personal"?e.applicationType==="personal_statement":e.applicationType!=="personal_statement"))&&(!q||`${e.title} ${e.targetSchool??""}`.toLowerCase().includes(q.toLowerCase())));

  const zh = locale === "zh-CN";
  const say = (en: string, cn: string) => zh ? cn : en;
  const filters = [
    { value: "", label: say("All essays", "全部文书"), count: essays.length },
    { value: "personal", label: say("Personal statements", "主文书"), count: essays.filter(essay => essay.applicationType === "personal_statement").length },
    { value: "supplements", label: say("Supplements & other", "补充文书及其他"), count: essays.filter(essay => essay.applicationType !== "personal_statement").length },
  ];
  const tools = [
    { href: "/essays/materials", title: say("My material & references", "我的素材与私人资料"), detail: materialCount ? say(`${materialCount} saved ${materialCount === 1 ? "item" : "items"} · browse your library.`, `已保存 ${materialCount} 条资料 · 浏览资料库。`) : say("Collect real stories and private references.", "保存真实经历及私人参考资料。"), color: "bg-teal-soft text-teal-dark" },
    { href: "/writing-lab", title: say("Writing lab", "写作实验室"), detail: say("Practice each stage of writing.", "从选题到校对进行实操练习。"), color: "bg-sage-soft text-sage" },
    { href: "/model-essays", title: say("Model essays", "示例文书"), detail: say("Study annotated writing techniques.", "学习示例中的逐段写作技巧。"), color: "bg-amber-soft text-amber" },
    { href: "/essays/reuse", title: say("Essay reuse planner", "文书复用规划"), detail: say("Map overlapping prompts and adapt your material.", "规划相似题目并调整已有素材。"), color: "bg-coral-soft text-coral-dark" },
  ];

  return (
    <div className="container-page py-8 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
        <div className="min-w-0">
          <p className="text-sm text-ink-soft wrap-anywhere">{t("dashboard.greeting")}{user.displayName ? `, ${user.displayName}` : ""}</p>
          <h1 className="mt-1 text-3xl font-semibold sm:text-4xl">{t("dashboard.title")}</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/essays/schools" className="btn btn-secondary">{say("Schools & supplements", "选校与补充文书")}</Link>
          {essays.length > 0 ? <Link href="/essays/new" className="btn btn-primary">+ {t("dashboard.newEssay")}</Link> : null}
        </div>
      </div>

      {essays.length > 0 ? (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <nav className="flex flex-wrap gap-1 rounded-xl border border-line bg-card p-1" aria-label={say("Essay types", "文书类别")}>
            {filters.map(filter => (
              <Link key={filter.value} href={`/dashboard?${new URLSearchParams({...(filter.value ? {track: filter.value} : {}), ...(q ? {q} : {})})}`}
                aria-current={track === filter.value ? "page" : undefined}
                className={`btn btn-sm ${track === filter.value ? "btn-primary" : "btn-ghost"}`}>
                {filter.label} <span className="text-xs opacity-85" aria-label={String(filter.count)}>{filter.count}</span>
              </Link>
            ))}
          </nav>
          <form action="/dashboard" className="flex w-full gap-2 sm:w-auto">
            {track ? <input type="hidden" name="track" value={track} /> : null}
            <input type="search" name="q" defaultValue={q} className="input min-w-0" maxLength={120} aria-label={say("Search essays", "搜索文书")} placeholder={say("Title or school", "标题或学校")} />
            <button className="btn btn-secondary shrink-0 whitespace-nowrap">{say("Search", "搜索")}</button>
          </form>
        </div>
      ) : null}
      {essays.length === 0 ? (
        <div className="mt-6 grid gap-4 md:grid-cols-[1.4fr_1fr]">
          <div className="card border-t-4 border-t-teal bg-teal-soft/30 p-6 sm:p-8">
            <h2 className="text-2xl font-semibold">{t("dashboard.emptyTitle")}</h2>
            <p className="mt-3 text-ink-soft">{t("dashboard.emptyBody")}</p>
            <Link href="/essays/new" className="btn btn-primary mt-6">{t("dashboard.emptyCta")}</Link>
          </div>
          <div className="card p-6">
            <h2 className="text-lg font-semibold">{t("dashboard.emptyTipsTitle")}</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-ink-soft">
              {messages.dashboard.emptyTips.map((tip, i) => <li key={i}>{tip}</li>)}
            </ul>
          </div>
        </div>
      ) : (
        <ul className="mt-4 grid gap-4 md:grid-cols-2">
          {visible.map((e) => {
            const pct = e.wordLimit ? Math.min(100, Math.round((e.draftWordCount / e.wordLimit) * 100)) : null;
            const over = e.wordLimit ? e.draftWordCount > e.wordLimit : false;
            return (
              <li key={e.id} className="card flex flex-col p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="wrap-anywhere text-lg font-semibold">
                      <Link href={`/essays/${e.id}`} className="text-ink">{e.title}</Link>
                    </h2>
                    <p className="text-sm text-ink-soft">
                      {t(`appType.${e.applicationType}` as never)}
                      {e.targetSchool ? ` · ${e.targetSchool}` : ""}
                    </p>
                  </div>
                  <span className="badge badge-neutral">{t(`status.${e.status}` as never)}</span>
                </div>
                <div className="mt-4">
                  <p className="text-sm">
                    {e.wordLimit ? t("common.wordsOfLimit", { count: e.draftWordCount, limit: e.wordLimit }) : `${t("common.wordsShort", { count: e.draftWordCount })} · ${t("dashboard.noLimit")}`}
                  </p>
                  {pct !== null ? (
                    <div
                      className="mt-2 h-2 overflow-hidden rounded-full bg-paper-2"
                      role="progressbar"
                      aria-valuemin={0}
                      aria-valuemax={e.wordLimit!}
                      aria-valuenow={Math.min(e.draftWordCount, e.wordLimit!)}
                      aria-valuetext={t("common.wordsOfLimit", { count: e.draftWordCount, limit: e.wordLimit! })}
                      aria-label={t("common.wordsOfLimit", { count: e.draftWordCount, limit: e.wordLimit! })}
                    >
                      <div className={`h-full ${over ? "bg-amber" : "bg-sage"}`} style={{ width: `${pct}%` }} />
                    </div>
                  ) : null}
                </div>
                <p className="mt-3 text-xs text-ink-faint">
                  {t("common.lastEdited", { date: formatDate(e.updatedAt, locale, true) })} ·{" "}
                  {e.versionCount === 0 ? t("dashboard.noVersions") : e.versionCount === 1 ? t("dashboard.oneVersion") : t("dashboard.versions", { count: e.versionCount })}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link href={`/essays/${e.id}`} className="btn btn-primary btn-sm">{t("dashboard.continue")}</Link>
                  {e.latestFeedbackId ? (
                    <Link href={`/essays/${e.id}/feedback/${e.latestFeedbackId}`} className="btn btn-secondary btn-sm">{t("dashboard.viewFeedback")}</Link>
                  ) : null}
                  <EssayActions essayId={e.id} title={e.title} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {essays.length > 0 && !visible.length ? (
        <div className="card mt-4 p-6 text-center">
          <p className="font-semibold">{say("No matching essays.", "没有匹配的文书。")}</p>
          <Link href="/dashboard" className="mt-2 inline-block text-sm">{say("Clear filters", "清除筛选")}</Link>
        </div>
      ) : null}

      <section className="mt-9" aria-labelledby="writing-tools">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="writing-tools" className="text-xl font-semibold">{say("Writing tools", "写作工具")}</h2>
          <div className="flex flex-wrap gap-4 text-sm">
            <Link href="/guides/personal-statement">{t("guide.navLink")}</Link>
            {!essayEdition ? <Link href="/my-list/plan">{say("My application plan", "我的申请时间表")}</Link> : null}
          </div>
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {tools.map(tool => (
            <Link key={tool.href} href={tool.href} className="card flex min-w-0 flex-col gap-2 p-4 text-ink no-underline transition-colors hover:border-teal">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-sans text-sm font-semibold">{tool.title}</h3>
                <span className={`shrink-0 rounded-md px-1.5 text-sm font-semibold ${tool.color}`} aria-hidden="true">→</span>
              </div>
              <p className="text-sm text-ink-soft">{tool.detail}</p>
            </Link>
          ))}
        </div>
      </section>
      <p className="mt-8 text-sm text-ink-soft">{t("disclaimer.policies")}</p>
    </div>
  );
}
