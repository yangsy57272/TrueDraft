import Link from "next/link";
import { COMMON_APP_PROMPTS } from "@/content/guides/personal-statement";
import { getResearchRun } from "@/server/services/profile";
import type { ResearchResult } from "@/components/schools/SchoolResearchWorkspace";
import type { Metadata } from "next";
import { getT } from "@/i18n/server";
import { requirePageUser } from "@/server/session";
import { EssayForm } from "@/components/editor/EssayForm";
import { listEntries } from "@/server/services/college-list";
import { getSupplementPrompt } from "@/server/services/supplements";
import { getEssay } from "@/server/services/essays";
import { supplementPromptText, wordLimitFor } from "@/lib/supplements";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("essayForm.newTitle") };
}

export default async function NewEssayPage({ searchParams }: { searchParams: Promise<{ research?: string; listEntry?: string; school?: string; supp?: string; n?: string; type?: string; from?: string; coach?: string; prompt?: string }> }) {
  const user = await requirePageUser();
  const { t, locale } = await getT();
  const sp = await searchParams;
  const entries = await listEntries(user.id);
  const listOptions = entries.map((e) => ({ id: e.id, name: locale === "zh-CN" && e.schoolNameZh ? e.schoolNameZh : e.schoolName }));
  const supp = sp.supp && sp.n ? await getSupplementPrompt(sp.supp, Number(sp.n)) : null;
  // A supplement prompt links to the school's list entry automatically when the school is on the list.
  const linked = supp
    ? entries.find((e) => e.schoolId === supp.schoolId)
    : entries.find((e) => e.id === sp.listEntry);
  let initial: Parameters<typeof EssayForm>[0]["initial"] = linked
    ? { listEntryId: linked.id, applicationType: "supplemental" as const, targetSchool: linked.schoolName.slice(0, 160), title: `${linked.schoolName} supplement`.slice(0, 160) }
    : undefined;
  if (supp) {
    const limit = wordLimitFor(supp.prompt);
    initial = {
      ...initial,
      applicationType: "supplemental",
      targetSchool: supp.schoolName.slice(0, 160),
      title: `${supp.schoolName} supplement #${supp.prompt.order}`.slice(0, 160),
      promptText: supplementPromptText(supp.prompt),
      wordLimit: limit ? String(limit) : "",
      context: [supp.prompt.requirement, supp.prompt.limitText, supp.prompt.notes].filter(Boolean).join(" · "),
    };
    // "Adapt an existing draft": start from the student's own earlier essay (never from anyone else's).
    const source = sp.from && /^[0-9a-f-]{36}$/.test(sp.from) ? await getEssay(user.id, sp.from).catch(() => null) : null;
    if (source) {
      initial = { ...initial, draft: source.draft, context: [initial.context, `Adapted from your essay “${source.title}”. Rework it for this school’s exact prompt and limit.`].filter(Boolean).join("\n").slice(0, 2000) };
    }
  } else if (sp.type === "ucas") {
    initial = { applicationType: "personal_statement", title: "UCAS subject preparation", wordLimit: "", promptText: "UCAS subject preparation: verify the current questions on the official application form and draft each response from your own evidence.", context: "Shared UCAS statement: focus on your subject across choices. Confirm the current three-question format, at least 350 characters per answer and 4,000 characters overall including spaces. Use the official form to check character limits; the workspace word count is not a character-limit check." };
  } else if (sp.type === "personal_statement") {
    initial = { ...initial, applicationType: "personal_statement", title: t("guide.essayTitle"), wordLimit: "650", promptText: COMMON_APP_PROMPTS[Number(sp.prompt)-1] ?? "" };
  }
  if (sp.research) {
    const run = await getResearchRun(user.id, sp.research);
    const research = run?.result as ResearchResult | null;
    if (run && research?.evidence) {
      const r = research.evidence; const linkedResearch = entries.find(e => e.schoolName === r.schoolName);
      const sharedUcas = r.country === "UK";
      initial = { applicationType: sharedUcas ? "personal_statement" : "why_school", targetSchool: sharedUcas ? "" : r.schoolName.slice(0,160), title: `${sharedUcas ? "UCAS subject preparation" : r.schoolName + " Why School"} — ${r.program}`.slice(0,160), listEntryId: sharedUcas ? "" : linkedResearch?.id ?? "", context: `[TrueDraft research:${run.id}]\nProgramme: ${r.program}\n${sharedUcas ? "Shared UCAS statement: focus on subject motivation and preparation; use school research to understand the subject, without naming one university. Confirm the three-question character limits in the current UCAS form." : "Check the actual school prompt and limit before drafting. Use the saved research for factual references; confirm current course and access information."}` };
    }
  }
  return (
    <div className="container-prose py-10">
      <h1 className="text-3xl font-semibold">{t("essayForm.newTitle")}</h1>
      <p className="mt-2 text-ink-soft">{t("essayForm.newIntro")}</p>
      {supp?.prompt.wording === "summary" ? (
        <div className="notice mt-4 text-sm">
          <p>{t("supplements.summary")}</p>
          {supp.verification?.referenceUrl ? <p><a href={supp.verification.referenceUrl} target="_blank" rel="noopener noreferrer">{locale === "zh-CN" ? "本季外部题目记录（待官方核对）" : "Current-cycle external report (verify in application)"} ↗</a></p> : null}
          {supp.sourceUrl ? <a href={supp.sourceUrl} target="_blank" rel="noopener noreferrer">{t("supplements.officialPage")} ↗</a> : null}
        </div>
      ) : null}
      {!supp&&!linked&&!sp.research ? <details className="card mt-5 p-4" open={sp.type==="personal_statement"&&!sp.prompt}><summary className="cursor-pointer font-semibold">{locale==="zh-CN"?"选择主文书题目或国际申请格式":"Choose a personal statement prompt or application format"}</summary><p className="mt-2 text-sm text-ink-soft">{locale==="zh-CN"?"使用已有 Common App 参考题目或手动填写实际申请系统的题目。写作前核对官方要求。":"Use a recorded Common App prompt or enter the exact prompt from your current application. Confirm official requirements before writing."}</p><ol className="mt-3 space-y-2 text-sm">{COMMON_APP_PROMPTS.map((prompt,i)=><li key={i}><Link href={`/essays/new?type=personal_statement&prompt=${i+1}`} className="block rounded-lg border border-line p-3 hover:bg-paper-2">{i+1}. {prompt}</Link></li>)}</ol><div className="mt-3 flex flex-wrap gap-2"><Link href="/essays/new?type=ucas" className="btn btn-secondary btn-sm">{locale==="zh-CN"?"UCAS / 学科陈述":"UCAS / subject statement"}</Link><Link href="/essays/schools" className="btn btn-secondary btn-sm">{locale==="zh-CN"?"选校补充文书":"School supplements"}</Link><Link href="/writing-lab/subject-statement" className="btn btn-secondary btn-sm">{locale==="zh-CN"?"学科陈述练习":"Subject statement exercise"}</Link></div></details>:null}
      <div className="card mt-8 p-5 sm:p-8">
        <EssayForm key={`${sp.type??""}:${sp.prompt??""}:${sp.supp??""}:${sp.n??""}`} mode={{ kind: "create" }} defaultLanguage={user.feedbackLanguage} listOptions={listOptions} initial={initial} coachOnCreate={Boolean(supp) || sp.coach === "1"} />
      </div>
    </div>
  );
}
