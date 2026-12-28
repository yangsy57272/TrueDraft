import Link from "next/link";
import { redirect } from "next/navigation";
import { isEssayEdition } from "@/config/edition";
import type { Metadata } from "next";
import { getT } from "@/i18n/server";
import { requirePageUser } from "@/server/session";
import { getProfile } from "@/server/services/profile";
import { listEntries } from "@/server/services/college-list";
import { listEssays } from "@/server/services/essays";
import { DeferStep } from "@/components/journey/DeferStep";
import { JOURNEY_STEPS, type JourneyStepKey } from "@/lib/journey-steps";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("journey.title"), robots: { index: false } };
}

type Status = "not_started" | "started" | "deferred" | "learn";

const STATUS_STYLE: Record<Status, { cls: string; icon: string; key: string }> = {
  not_started: { cls: "badge-neutral", icon: "○", key: "journey.statusNotStarted" },
  started: { cls: "badge-developing", icon: "◐", key: "journey.statusStarted" },
  deferred: { cls: "badge-neutral", icon: "↷", key: "journey.statusDeferred" },
  learn: { cls: "badge-neutral", icon: "◇", key: "journey.statusLearn" },
};

const SUBMITTED = ["submitted", "admitted", "waitlisted", "deferred", "denied", "withdrawn"];

export default async function JourneyPage() {
  const user = await requirePageUser();
  if (isEssayEdition()) redirect("/dashboard");
  const { t, locale } = await getT();
  const [profile, list, essays] = await Promise.all([getProfile(user.id), listEntries(user.id), listEssays(user.id)]);

  // Statuses only say whether a step has been started. Facts say what exists, without claiming
  // a step is "done" — an essay with a saved version, or a list with labels, isn't finished.
  const majorsDeferred = profile.deferredSteps.includes("majors");
  const directory = list.filter((e) => e.schoolId).length;
  const labelled = list.filter((e) => e.category !== "unsure" && e.round !== "undecided").length;
  const allDeadlines = list.flatMap((e) => e.deadlines);
  const versioned = essays.filter((e) => e.versionCount > 0).length;
  const hasProfile = profile.courses.length + profile.activities.length + profile.honors.length > 0 || Boolean(profile.interests.trim());
  const statuses: Record<JourneyStepKey, Status> = {
    profile: hasProfile ? "started" : "not_started",
    majors: profile.intendedMajors.length ? "started" : majorsDeferred ? "deferred" : "not_started",
    cds: "learn",
    schools: directory ? "started" : "not_started",
    list: list.length ? "started" : "not_started",
    essays: essays.length ? "started" : "not_started",
    track: allDeadlines.length || list.some((e) => SUBMITTED.includes(e.status)) ? "started" : "not_started",
  };
  const facts: Record<JourneyStepKey, string | null> = {
    profile: hasProfile
      ? t("journey.facts.profile", { courses: profile.courses.length, activities: profile.activities.length, honors: profile.honors.length }) +
        (profile.interests.trim() ? ` · ${t("journey.facts.interests")}` : "")
      : null,
    majors: profile.intendedMajors.length ? t("journey.facts.majors", { count: profile.intendedMajors.length }) : majorsDeferred ? t("journey.facts.majorsLater") : null,
    cds: null,
    schools: directory ? t("journey.facts.schools", { count: directory }) : null,
    list: list.length ? t("journey.facts.list", { labelled, total: list.length }) : null,
    essays: essays.length ? t("journey.facts.essays", { count: essays.length, versioned }) : null,
    track: list.length
      ? t("journey.facts.track", { deadlines: allDeadlines.length, done: allDeadlines.filter((d) => d.done).length, submitted: list.filter((e) => SUBMITTED.includes(e.status)).length, total: list.length })
      : null,
  };
  const steps = JOURNEY_STEPS;
  const planningSteps = steps.filter((s) => statuses[s.key] !== "learn");
  const startedCount = planningSteps.filter((s) => statuses[s.key] === "started").length;
  const nextStep = steps.findIndex((s) => statuses[s.key] === "not_started");
  const next = nextStep >= 0 ? steps[nextStep] : undefined;
  const resumeEssay = essays.find((essay) => essay.status !== "submitted");

  return (
    <div className="container-page py-8 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-semibold sm:text-4xl">{t("journey.title")}</h1>
          <p className="mt-2 text-ink-soft">{t("journey.intro")}</p>
        </div>
        <Link className="btn btn-primary" href="/my-list/hub">{locale === "zh-CN" ? "申请行动中心" : "Application action centre"} <span aria-hidden="true">→</span></Link>
      </div>
      <div className="mt-6 grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      <section className="card p-5" aria-label={locale === "zh-CN" ? "申请进度" : "Application progress"}>
        <p className="text-sm font-semibold text-ink">{t("journey.progress", { started: startedCount, total: planningSteps.length })}</p>
        <div className="mt-2 flex gap-1" aria-hidden="true">
          {planningSteps.map((s) => (
            <span key={s.key} className="h-2 flex-1 rounded-full bg-line" style={statuses[s.key] === "started" ? { background: s.color } : undefined} />
          ))}
        </div>
        <p className="mt-2 text-xs text-ink-soft">{t("journey.progressHelp")}</p>
        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-line pt-4 sm:grid-cols-3">
          {[
            { label: locale === "zh-CN" ? "选校清单中的学校" : "Schools on your list", value: list.length, color: "text-teal" },
            { label: locale === "zh-CN" ? "已记录的待办截止事项" : "Recorded open deadlines", value: allDeadlines.filter(deadline => !deadline.done).length, color: "text-amber" },
            { label: locale === "zh-CN" ? "已保存的文书" : "Saved essays", value: essays.length, color: "text-sage" },
          ].map(item => <div key={item.label}><p className={`text-2xl font-semibold tabular-nums ${item.color}`}>{item.value}</p><p className="text-sm text-ink-soft">{item.label}</p></div>)}
        </div>
      </section>

      <div className="grid gap-3">
        {next ? (
          <section className="card border-l-4 p-5 sm:p-6" style={{ borderLeftColor: next.color, background: next.soft }} aria-labelledby="next-step">
            <p className="text-sm font-semibold" style={{ color: next.color }}>
              {t("journey.nextUp")} · {t("journey.stepLabel", { n: nextStep + 1 })}
            </p>
            <h2 id="next-step" className="mt-1 text-2xl font-semibold">{t(`journey.steps.${next.key}.title`)}</h2>
            <p className="mt-2 max-w-2xl text-ink-soft">{t(`journey.steps.${next.key}.body`)}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link href={next.href} className="btn btn-primary">{t(`journey.actions.${next.key}`)} <span aria-hidden="true">→</span></Link>
              {next.key === "majors" ? <DeferStep step="majors" deferred={false} /> : null}
            </div>
          </section>
        ) : <p className="notice notice-info">{t("journey.keepGoing")}</p>}
        {resumeEssay ? (
          <section className="card flex min-w-0 flex-col items-start border-l-4 border-l-coral p-5 sm:p-6" aria-labelledby="resume-essay">
            <h2 id="resume-essay" className="text-xl font-semibold">{t("journey.resumeEssay")}</h2>
            <p className="mt-2 mb-4 wrap-anywhere text-ink-soft" dir="auto">{resumeEssay.title}</p>
            <Link href={`/essays/${resumeEssay.id}`} className="btn btn-secondary mt-auto">{t("journey.openDraft")} <span aria-hidden="true">→</span></Link>
          </section>
        ) : null}
      </div>

      </div>

      <h2 className="mt-8 text-xl font-semibold">{t("journey.allSteps")}</h2>
      <ol className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {steps.map((s, i) => {
          const st = STATUS_STYLE[statuses[s.key]];
          return (
            <li key={s.key} className="card flex min-w-0 flex-col border-t-4 p-4 sm:p-5" style={{ borderTopColor: s.color }}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-lg text-sm font-semibold" style={{ background: s.soft, color: s.color }}>
                  {i + 1}
                </span>
                <span className={`badge ${st.cls}`}>
                  <span aria-hidden="true">{st.icon}</span>
                  {t(st.key as never)}
                </span>
              </div>
              <h3 className="mt-3 text-lg font-semibold">
                <span className="sr-only">{i + 1}. </span>
                {t(`journey.steps.${s.key}.title`)}
              </h3>
                <p className="mt-2 text-sm text-ink-soft">{t(`journey.steps.${s.key}.body`)}</p>
                {facts[s.key] ? <p className="mt-2 text-sm font-medium">{facts[s.key]}</p> : null}
                <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
                  <Link href={s.href} className="btn btn-secondary btn-sm">
                    {t(`journey.actions.${s.key}`)} <span aria-hidden="true">→</span>
                  </Link>
                  {s.key === "majors" && next?.key !== "majors" && !profile.intendedMajors.length ? <DeferStep step="majors" deferred={majorsDeferred} /> : null}
                  {s.key === "schools" && profile.intendedMajors.some((m) => m.cipFamily) ? (
                    <Link href="/schools/recommended" className="btn btn-secondary btn-sm">{t("recommend.cta")} →</Link>
                  ) : null}
                  {s.key === "essays" ? (
                    <Link href="/guides/personal-statement" className="btn btn-secondary btn-sm">{t("guide.navLink")}</Link>
                  ) : null}
                </div>
            </li>
          );
        })}
      </ol>
      <p className="mt-8 text-sm text-ink-soft">{t("journey.disclaimer")}</p>
    </div>
  );
}
