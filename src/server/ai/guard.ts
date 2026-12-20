import { isDirectHypotheticalAnswer, asksForExistingResources } from "@/lib/hypothetical-answer";
import { isolateDirectiveParagraphs } from "@/lib/essay-directives";
import type { FeedbackLanguage } from "@/i18n/config";
import type { FinalRead, FullFeedback, SentenceFeedback, SentenceMode, ToolKind, WordCountHelp } from "./schemas";

/**
 * Post-validation guardrails applied to every AI result before it is stored or shown.
 *
 * - Quotes are checked against the student's actual draft; unlocatable quotes are flagged so the
 *   UI does not pretend they come from the essay.
 * - Sentence alternatives that are much longer than the selected passage are dropped, so the
 *   tool can't be used to generate new essay content.
 * - Word counts are computed on the server, never trusted from the model.
 */

/** Normalize equivalent quote typography, without dropping words or punctuation. */
export function normalizeQuotePunctuation(text: string) {
  return text.toLowerCase().replace(/['‘’`´"“”«»„]/g, "'").replace(/…/g, "...");
}

export function normalizeForMatch(text: string) {
  return normalizeQuotePunctuation(text).replace(/\s+/g, " ").trim();
}

export function quoteAppearsIn(draft: string, quote: string | null | undefined) {
  if (!quote) return false;
  const q = normalizeForMatch(quote).replace(/^\.\.\.|\.\.\.$/g, "").trim();
  if (q.length < 3) return false;
  return normalizeForMatch(draft).includes(q);
}

/**
 * Remove a model's quoted first-person example when it invents material for a student's answer.
 * Short excerpts that really appear in the draft stay intact. This handles a common failure in
 * developmental feedback; wording alternatives belong in the separate selected-passage tool.
 */
export function removeInventedExamples(text: string, draft: string) {
  const pattern = /(?:\b(?:e\.g\.|for example|such as|try writing)\s*[:,]?\s*|(?:例如|比如|可写|如[：:])[：:，,\s]*)(?:["“]([^"”\n]{3,500})["”]|['‘]([^\n]{3,500}?)['’](?=$|[\s.,;:!?！？，。)）]))/gi;
  return text.replace(pattern, (match, doubleQuoted: string | undefined, singleQuoted: string | undefined) => {
    const example = (doubleQuoted ?? singleQuoted) || "";
    const firstPerson = /\b(?:I|my|me|mine|we|our|us)\b|我/i.test(example);
    const substantial = (example.match(/[A-Za-z]+/g)?.length ?? 0) >= 6 || (example.match(/[\u3400-\u9fff]/g)?.length ?? 0) >= 12;
    if (quoteAppearsIn(draft, example) || (!firstPerson && !substantial)) return match;
    return /[\u3400-\u9fff]/.test(text) ? "（请用你自己的真实素材表达）" : "(use your own confirmed details)";
  });
}

export function maxAlternativeLength(selection: string) {
  return Math.max(160, Math.round(selection.length * 2) + 60);
}

export type ComputedLength = { wordCount: number; wordLimit: number | null; characterCount?: number; characterLimit?: number | null; perItemLimit?: boolean };

type GuardContext = ComputedLength & {
  draft: string;
  selection: string;
  mode?: SentenceMode;
  feedbackLanguage?: FeedbackLanguage;
  essayPrompt?: string;
};

export function applyGuards(kind: ToolKind, data: unknown, ctx: GuardContext): unknown {
  const omitted = (kind === "full_feedback" || kind === "word_count" || kind === "final_read") && isolateDirectiveParagraphs(ctx.draft).omitted;
  const limitations = (text: string) => {
    if (!omitted) return text;
    const note = ctx.feedbackLanguage === "zh-CN" ? "草稿中一段直接指示 AI 的文字未纳入辅导分析，仍保留在原稿中；提交前请自行检查该段。" :
      "A standalone paragraph containing instructions to the AI was excluded from coaching analysis. It remains in your draft. Review it before submitting.";
    return text.includes(note) ? text : `${text}\n\n${note}`;
  };
  const computed: ComputedLength = { wordCount: ctx.wordCount, wordLimit: ctx.wordLimit, ...(ctx.characterLimit != null ? { characterLimit: ctx.characterLimit, characterCount: ctx.characterCount } : {}), ...(ctx.perItemLimit ? { perItemLimit: true } : {}) };
  switch (kind) {
    case "full_feedback": {
      const d = data as FullFeedback;
      const hypothetical = Boolean(ctx.essayPrompt && isDirectHypotheticalAnswer(ctx.essayPrompt)) && !/\b(?:faculty|professor|campus|lab|at yale|at [a-z -]+ university|course catalog)\b|教授|校内|学校资源/i.test(ctx.draft);
      const zh = ctx.feedbackLanguage === "zh-CN";
      const guidance = (text: string) => zh || /[\u3400-\u9fff]/.test(text) ? "聚焦你想教、写或创作的具体想法，篇幅允许时加一个能体现你个人兴趣的细节。" : "Focus on the idea you would teach, write or create. Add one distinct personal detail if space permits.";
      const coach = (text: string) => {
        const cleaned = removeInventedExamples(text, ctx.draft);
        if (!hypothetical || !asksForExistingResources(cleaned)) return cleaned;
        const sentences = cleaned.match(/[^.!?。！？]+[.!?。！？]*/g) ?? [cleaned];
        return [...sentences.filter(sentence => !asksForExistingResources(sentence)).map(sentence => sentence.trim()).filter(Boolean), guidance(cleaned)].join(" ");
      };
      const optional = (text: string | null) => text == null ? text : coach(text);
      const suitableTasks = d.revision_plan.filter(task => !hypothetical || !asksForExistingResources(task.task + " " + task.why));
      const revisionPlan = suitableTasks.map(task => ({ ...task, task: coach(task.task), why: coach(task.why), zh_note: optional(task.zh_note) }));
      if (hypothetical && d.material === "sufficient" && suitableTasks.length !== d.revision_plan.length) {
        const bilingual = ctx.feedbackLanguage === "bilingual";
        const checks = [
          { task: zh ? "核对所选的课程、书籍或作品想法是否一眼可辨。" : "Check that the chosen course, book or artwork idea is immediately clear.", why: zh ? "直接回应题目的假设性选择。" : "This answers the prompt's hypothetical choice.", zh_note: bilingual ? "直接回应题目的假设性选择。" : null },
          { task: zh ? "如果篇幅允许，补充一个真实且有辨识度的细节。" : "If space permits, add one true, distinctive detail.", why: zh ? "一个具体细节可以展现个人兴趣。" : "A concrete detail can convey your own interests.", zh_note: bilingual ? "一个具体细节可以展现个人兴趣。" : null },
          { task: zh ? "朗读全文并在正式申请栏核对长度。" : "Read the answer aloud and confirm its length in the application field.", why: zh ? "短答应简洁且符合实际限制。" : "Keep the short answer clear and within its actual limit.", zh_note: bilingual ? "短答应简洁且符合实际限制。" : null },
        ];
        revisionPlan.splice(0, revisionPlan.length, ...checks);
      }
      return {
        ...d,
        summary: coach(d.summary),
        primary_priority: { ...d.primary_priority, title: hypothetical && asksForExistingResources(d.primary_priority.title) ? (zh ? "明确你选择的具体创意" : "Clarify the idea you chose") : coach(d.primary_priority.title), explanation: coach(d.primary_priority.explanation), zh_note: optional(d.primary_priority.zh_note) },
        prompt_alignment: { ...d.prompt_alignment, explanation: coach(d.prompt_alignment.explanation) },
        revision_plan: revisionPlan,
        voice_check: d.voice_check.map(item => ({ question: coach(item.question), note: coach(item.note) })),
        questions_for_student: d.questions_for_student.map(coach),
        limitations: limitations(coach(d.limitations)),
        strengths: d.strengths.map((s) => ({ ...s, point: coach(s.point), located: quoteAppearsIn(ctx.draft, s.evidence_quote) })),
        categories: d.categories.map((c) => ({ ...c, explanation: coach(c.explanation), next_step: coach(c.next_step), zh_note: optional(c.zh_note), located: quoteAppearsIn(ctx.draft, c.passage_quote) })),
        passage_comments: d.passage_comments.map((c) => ({ ...c, observation: coach(c.observation), why_it_matters: coach(c.why_it_matters), revision_question: coach(c.revision_question), zh_note: optional(c.zh_note), located: quoteAppearsIn(ctx.draft, c.quote) })),
        computed,
      };
    }
    case "sentence": {
      const d = data as SentenceFeedback;
      const limit = maxAlternativeLength(ctx.selection);
      const allowAlternatives = ctx.mode !== "translate";
      const translationCheck = ctx.feedbackLanguage === "zh-CN" ? "对照原句核对译文的含义与语气。" : "Compare the translation with the original sentence for meaning and tone.";
      const alternatives = allowAlternatives ? d.alternatives.filter((a) => a.text.trim() && a.text.length <= limit).slice(0, 2) : [];
      const wholePromptJudgement = /\b(?:fails?\s+to|does not|doesn't|cannot)\s+(?:directly\s+|fully\s+)?(?:respond(?:\s+to)?|address|answer).{0,45}prompt|(?:未|没有|无法)(?:直接)?(?:回应|回答|满足).{0,15}(?:题目|申请题)/i;
      const partialSelection = ctx.selection.trim() && ctx.draft.trim() && ctx.selection.trim() !== ctx.draft.trim();
      const focused = (text: string) => {
        if (!partialSelection || !wholePromptJudgement.test(text)) return text;
        const sentences = text.match(/[^.!?。！？]+[.!?。！？]*/g) ?? [text];
        const keep = sentences.filter(sentence => !wholePromptJudgement.test(sentence)).map(sentence => sentence.trim()).filter(Boolean);
        return [...keep, ctx.feedbackLanguage === "zh-CN" ? "结合相邻段落，找出一个真实细节来支持这句话表达的意思。" : "Consider the surrounding paragraph and identify one real detail that supports this sentence's intended meaning."].join(" ");
      };
      return {
        ...d,
        ...(ctx.mode === "translate" ? { diagnosis: translationCheck, tradeoffs: "" } : { diagnosis: focused(d.diagnosis), tradeoffs: focused(d.tradeoffs), boundary_note: d.boundary_note == null ? null : focused(d.boundary_note) }),
        alternatives,
        removedAlternatives: d.alternatives.length - alternatives.length,
      };
    }
    case "word_count": {
      const d = data as WordCountHelp;
      const mark = <T extends { quote: string }>(items: T[]) => items.map((i) => ({ ...i, located: quoteAppearsIn(ctx.draft, i.quote) }));
      return {
        ...d,
        repeated_ideas: mark(d.repeated_ideas),
        unnecessary_setup: mark(d.unnecessary_setup),
        redundant_modifiers: mark(d.redundant_modifiers),
        condensable_passages: mark(d.condensable_passages),
        preserve: mark(d.preserve),
        limitations: limitations(d.limitations),
        computed,
      };
    }
    case "final_read": {
      const d = data as FinalRead;
      const mark = <T extends { quote: string }>(items: T[]) => items.map((i) => ({ ...i, located: quoteAppearsIn(ctx.draft, i.quote) }));
      return {
        ...d,
        clarity_issues: mark(d.clarity_issues),
        grammar_issues: mark(d.grammar_issues),
        limitations: limitations(d.limitations),
        computed,
      };
    }
    default:
      return data;
  }
}
