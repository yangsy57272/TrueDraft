import { getResearchRun } from "@/server/services/profile";
import type { ResearchResult } from "@/components/schools/SchoolResearchWorkspace";
import type { Metadata } from "next";
import { getT } from "@/i18n/server";
import { requirePageUser } from "@/server/session";
import { EssayForm } from "@/components/editor/EssayForm";
import { listEntries } from "@/server/services/college-list";
import { getSupplementPrompt } from "@/server/services/supplements";
import { getEssay } from "@/server/services/essays";
import { wordLimitFor } from "@/lib/supplements";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("essayForm.newTitle") };
}

export default async function NewEssayPage({ searchParams }: { searchParams: Promise<{ research?: string; listEntry?: string; school?: string; supp?: string; n?: string; type?: string; from?: string }> }) {
  const user = await requirePageUser();
  const { t, locale } = await getT();
  const sp = await searchParams;
  const entries = await listEntries(user.id);
  const listOptions = entries.map((e) => ({ id: e.id, name: locale === "zh-CN" && e.schoolNameZh ? e.schoolNameZh : e.schoolName }));
  const supp = sp.supp && sp.n ? await getSupplementPrompt(sp.supp, Number(sp.n)) : null;
  // A supplement prompt links to the school's list entry automatically when the school is on the list.
  const linked = entries.find((e) => e.id === sp.listEntry) ?? (supp ? entries.find((e) => e.schoolId === supp.schoolId) : undefined);
  let initial: Parameters<typeof EssayForm>[0]["initial"] = linked
    ? { listEntryId: linked.id, applicationType: "supplemental" as const, targetSchool: linked.schoolName.slice(0, 160), title: `${linked.schoolName} supplement`.slice(0, 160) }
    : undefined;
  if (supp) {
    const limit = wordLimitFor(supp.prompt);
    const promptText = supp.prompt.unit === "characters" && supp.prompt.limitText ? `${supp.prompt.prompt}\n\n(${supp.prompt.limitText})` : supp.prompt.prompt;
    initial = {
      ...initial,
      applicationType: "supplemental",
      targetSchool: supp.schoolName.slice(0, 160),
      title: `${supp.schoolName} supplement #${supp.prompt.order}`.slice(0, 160),
      promptText: promptText.slice(0, 4000),
      wordLimit: limit ? String(limit) : "",
      context: [supp.prompt.requirement, supp.prompt.limitText, supp.prompt.notes].filter(Boolean).join(" · "),
    };
    // "Adapt an existing draft": start from the student's own earlier essay (never from anyone else's).
    const source = sp.from && /^[0-9a-f-]{36}$/.test(sp.from) ? await getEssay(user.id, sp.from).catch(() => null) : null;
    if (source) {
      initial = { ...initial, draft: source.draft, context: [initial.context, `Adapted from your essay “${source.title}”. Rework it for this school’s exact prompt and limit.`].filter(Boolean).join("\n").slice(0, 2000) };
    }
  } else if (sp.type === "ucas") {
    initial = { applicationType: "personal_statement", title: "UCAS subject preparation", wordLimit: "", context: "Shared UCAS statement: focus on your subject across choices. Confirm the current three-question format, at least 350 characters per answer and 4,000 characters overall including spaces. Use the official form to check character limits; the workspace word count is not a character-limit check." };
  } else if (sp.type === "personal_statement") {
    initial = { ...initial, applicationType: "personal_statement", title: t("guide.essayTitle"), wordLimit: "650" };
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
          {supp.sourceUrl ? <a href={supp.sourceUrl} target="_blank" rel="noopener noreferrer">{t("supplements.officialPage")} ↗</a> : null}
        </div>
      ) : null}
      <div className="card mt-8 p-5 sm:p-8">
        <EssayForm mode={{ kind: "create" }} defaultLanguage={user.feedbackLanguage} listOptions={listOptions} initial={initial} />
      </div>
    </div>
  );
}
