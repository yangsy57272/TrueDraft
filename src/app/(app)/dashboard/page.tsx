import Link from "next/link";
import type { Metadata } from "next";
import { getT } from "@/i18n/server";
import { formatDate } from "@/i18n/translate";
import { requirePageUser } from "@/server/session";
import { listEssays } from "@/server/services/essays";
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
  const essays = await listEssays(user.id);
  const essayEdition = isEssayEdition();
  const params=await searchParams;
  const track=params.track==="personal"||params.track==="supplements"?params.track:"";
  const q=typeof params.q==="string"?params.q.trim().slice(0,120):"";
  const visible=essays.filter(e=>(!track||(track==="personal"?e.applicationType==="personal_statement":e.applicationType!=="personal_statement"))&&(!q||`${e.title} ${e.targetSchool??""}`.toLowerCase().includes(q.toLowerCase())));

  return (
    <div className="container-page py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-ink-soft">{t("dashboard.greeting")}{user.displayName ? `, ${user.displayName}` : ""}</p>
          <h1 className="text-3xl font-semibold">{t("dashboard.title")}</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/essays/schools" className="btn btn-primary">{locale === "zh-CN" ? "选校与补充文书" : "Schools & supplements"}</Link>
          {!essayEdition ? <Link href="/my-list/plan" className="btn btn-secondary">{locale === "zh-CN" ? "我的申请时间表" : "My application plan"}</Link> : null}
          <Link href="/guides/personal-statement" className="btn btn-secondary">{t("guide.navLink")}</Link>
          <Link href="/essays/reuse" className="btn btn-secondary">{locale === "zh-CN" ? "文书复用规划" : "Essay reuse planner"}</Link>
          {essays.length || essayEdition ? <Link href="/essays/new" className="btn btn-accent">+ {t("dashboard.newEssay")}</Link> : null}
        </div>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {[["/writing-lab", "Writing lab", "写作实验室", "Hands-on exercises from topic to final review", "从选题到最终校对的实操练习"], ["/essays/materials", "My material & references", "我的素材与私人资料", "Save real stories, practice notes and private references", "保存真实故事、练习笔记和私人资料"], ["/model-essays", "Model essays", "示例文书", "Read annotated examples and practice their techniques", "阅读逐段讲解的示例并练习写法"]].map(([href,en,cn,detail,detailZh])=><Link key={href} href={href} className="card p-4 no-underline text-ink hover:border-teal"><h2 className="text-lg font-semibold">{locale==="zh-CN"?cn:en} →</h2><p className="mt-1 text-sm text-ink-soft">{locale==="zh-CN"?detailZh:detail}</p></Link>)}
      </div>
      {essays.length ? <div className="mt-6 flex flex-wrap items-center justify-between gap-3"><nav className="flex flex-wrap gap-2" aria-label={locale==="zh-CN"?"文书类别":"Essay types"}>{[["","All essays","全部文书"],["personal","Personal statements","主文书"],["supplements","Supplements & other","补充文书及其他"]].map(([v,en,cn])=><Link key={v} href={`/dashboard?${new URLSearchParams({...(v?{track:v}:{}),...(q?{q}:{})})}`} className={`btn btn-sm ${track===v?"btn-primary":"btn-secondary"}`}>{locale==="zh-CN"?cn:en}</Link>)}</nav><form action="/dashboard" className="flex gap-2">{track?<input type="hidden" name="track" value={track}/>:null}<input type="search" name="q" defaultValue={q} className="input min-w-0" maxLength={120} aria-label={locale==="zh-CN"?"搜索文书":"Search essays"} placeholder={locale==="zh-CN"?"标题或学校":"Title or school"}/><button className="btn btn-secondary">{locale==="zh-CN"?"搜索":"Search"}</button></form></div>:null}
      {essays.length === 0 ? (
        <div className="mt-8 grid gap-6 md:grid-cols-[1.4fr_1fr]">
          <div className="card paper-lines p-8">
            <h2 className="text-2xl font-semibold">{t("dashboard.emptyTitle")}</h2>
            <p className="mt-3 text-ink-soft">{t("dashboard.emptyBody")}</p>
            <Link href="/essays/new" className="btn btn-accent mt-6">{t("dashboard.emptyCta")}</Link>
          </div>
          <div className="card p-6">
            <h2 className="text-lg font-semibold">{t("dashboard.emptyTipsTitle")}</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-ink-soft">
              {messages.dashboard.emptyTips.map((tip, i) => <li key={i}>{tip}</li>)}
            </ul>
          </div>
        </div>
      ) : (
        <ul className="mt-8 grid gap-4 md:grid-cols-2">
          {visible.map((e) => {
            const pct = e.wordLimit ? Math.min(100, Math.round((e.draftWordCount / e.wordLimit) * 100)) : null;
            const over = e.wordLimit ? e.draftWordCount > e.wordLimit : false;
            return (
              <li key={e.id} className="card flex flex-col p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="truncate text-lg font-semibold">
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
                      aria-valuenow={e.draftWordCount}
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
      {essays.length && !visible.length ? <p className="notice mt-6">{locale==="zh-CN"?"没有匹配的文书。":"No matching essays."}</p>:null}
      <p className="mt-10 text-sm text-ink-soft">{t("disclaimer.policies")}</p>
    </div>
  );
}
