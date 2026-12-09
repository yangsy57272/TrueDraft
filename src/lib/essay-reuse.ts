/*
 * Essay reuse planner: groups supplemental prompts by the kind of story they ask for, so one strong
 * core draft can be adapted for several schools instead of starting every prompt from zero.
 *
 * Deterministic keyword rules (no AI). A grouping is a planning hint: the student still answers
 * each school's exact prompt, and "Why us?" answers always need school-specific research.
 */

export const PROMPT_TYPES = ["why_major", "why_school", "community", "challenge", "activity", "curiosity", "identity", "additional_info", "quick_take", "other"] as const;
export type PromptType = (typeof PROMPT_TYPES)[number];

type Limit = { limit: number | null; unit: "words" | "characters" | null };

const has = (text: string, re: RegExp) => re.test(text);

/** The kind of essay a prompt asks for. Order matters: the first matching rule wins. */
export function classifyPrompt(prompt: string, l: Limit = { limit: null, unit: null }): PromptType {
  const p = prompt.toLowerCase().replace(/\s+/g, " ").trim();
  const long = l.unit === "words" && (l.limit ?? 0) > 100;
  if (/^why (?:us|here)\??$/.test(p)) return "why_school";
  if (/^why [^?.]{1,30}\?$/.test(p) && long) return "why_major";
  if ((l.unit === "characters" && (l.limit ?? 0) <= 350) || (l.unit === "words" && (l.limit ?? 0) > 0 && (l.limit ?? 0) <= 35) || (p.length < 45 && !long)) return "quick_take";
  if (has(p, /\b(good match|best fit for you|your impression of|why (?:are you interested in attending|do you want to attend|have you decided to apply)|reasons for applying|new home|aspects of the college)/)) return "why_school";
  if (has(p, /\b((?:your|intended|alternate|selected|chosen|preferred|first[- ]choice|second[- ]choice) (?:\w+ )?majors?|majors? (?:you|in)\b|majors?\(s\)|major\/|academic (?:interest|interests|area|areas)|area of study|areas of study|field of study|intended (?:field|area|program)|program you (?:have )?selected|first[- ]choice|second[- ]choice|choose (?:this|the) (?:program|field)|profession|discipline|college or school|school of (?:engineering|business|nursing|architecture|arts)|undergraduate (?:college|school)|want to study|hope to study|plan to study)\b/)) return "why_major";
  if (has(p, /\b(why (?:are you|do you|have you|did you)[^.?]*\b(?:apply|attend|interested|want|choose|call)|why (?:us|here)|what (?:draws|attracts) you|appeal to you|good (?:match|fit)|best fit|your impression of|as you know it now|new home|what about [a-z&.' -]+ (?:interests|excites|appeals)|reasons for (?:applying|choosing))/)) return "why_school";
  if (has(p, /\b(anything else|additional information|not (?:captured|reflected|addressed) elsewhere|elsewhere in your application|absent from the rest|gap (?:in|where)|special circumstances|extenuating|impacted your (?:high school )?academic|disciplinary|covid|context\. is there anything)/)) return "additional_info";
  if (has(p, /(\ba (?:situation or )?challenge|challenges? (?:or adversity|you|that you)|\bunique opportunities or challenges|setback|obstacle|plan failed|failure|adversity|hardship|difficulty|difficult time|overc(?:ame|ome)|resilien|struggle)/)) return "challenge";
  if (has(p, /\b(community|communities|contribute|contribution|perspective|perspectives|divers|belong|welcom|inclusi|values|collaborat|disagree|someone (?:whose|who) (?:views|beliefs))/)) return "community";
  if (has(p, /\b(extracurricular|activity|activities|work experience|job|leadership|leader|role model|proud of|involvement|commitment)\b/)) return "activity";
  if (has(p, /\b(curious|curiosity|intellectual|learn more|lose (?:all )?track|excites you|fascinat|idea|question|wonder|explore|teach a class|nerd|rabbit hole|stem\b|research|built|created|invent)/)) return "curiosity";
  if (has(p, /\b(background|identity|culture|cultural|family|lived experience|who you are|your story|upbringing|heritage|shaped you)/)) return "identity";
  return "other";
}

export type ReusePrompt = { entryId: string; school: string; slug: string | null; order: number; prompt: string; requirement: string | null; limit: number | null; unit: "words" | "characters" | null; limitText: string | null };
export type ReuseEssay = { id: string; title: string; promptText: string; wordLimit: number | null; draftWordCount: number; applicationType: string; listEntryId: string | null };
export type ReuseGroup = {
  type: PromptType;
  prompts: (ReusePrompt & { type: PromptType })[];
  schools: number;
  /** The longest word limit in the group: draft the core at this length, then trim for shorter prompts. */
  coreWords: number | null;
  essays: (ReuseEssay & { type: PromptType })[];
  /** Prompts beyond the first that can start from the same core material. */
  reusable: number;
};

/** Personal statements are the richest source material for most other prompt types. */
const PS_TYPES = new Set<PromptType>(["challenge", "identity", "community", "curiosity", "activity"]);

export function planReuse(prompts: ReusePrompt[], essays: ReuseEssay[]) {
  const typed = prompts.map((p) => ({ ...p, type: classifyPrompt(p.prompt, p) }));
  const typedEssays = essays.filter((e) => e.applicationType !== "personal_statement").map((e) => ({ ...e, type: classifyPrompt(e.promptText, { limit: e.wordLimit, unit: e.wordLimit ? "words" as const : null }) }));
  const statements = essays.filter((e) => e.applicationType === "personal_statement");
  const groups: ReuseGroup[] = PROMPT_TYPES.map((type) => {
    const members = typed.filter((p) => p.type === type).sort((a, b) => wordsOf(b) - wordsOf(a) || a.school.localeCompare(b.school) || a.order - b.order);
    const words = members.filter((m) => m.unit === "words" && m.limit).map((m) => m.limit!);
    // Why-school answers reuse a structure, not content; quick takes and extra information don't share a core.
    const shareable = !["why_school", "quick_take", "additional_info", "other"].includes(type);
    return {
      type,
      prompts: members,
      schools: new Set(members.map((m) => m.entryId)).size,
      coreWords: words.length ? Math.max(...words) : null,
      essays: [...typedEssays.filter((e) => e.type === type), ...(PS_TYPES.has(type) ? statements.map((e) => ({ ...e, type })) : [])],
      reusable: shareable ? Math.max(0, members.length - 1) : 0,
    };
  }).filter((g) => g.prompts.length);
  const total = typed.length;
  const reusable = groups.reduce((n, g) => n + g.reusable, 0);
  return { groups, total, schools: new Set(typed.map((p) => p.entryId)).size, reusable, coreDrafts: total - reusable };
}

/** Sort key: word limits first (largest first); character limits and unknown limits after. */
function wordsOf(p: Limit) {
  if (p.unit === "words" && p.limit) return p.limit;
  if (p.unit === "characters" && p.limit) return p.limit / 6;
  return 0;
}

export const PROMPT_TYPE_COPY: Record<PromptType, { en: string; zh: string; tipEn: string; tipZh: string }> = {
  why_major: { en: "Why this major", zh: "为什么选这个专业", tipEn: "Write one core story about how your interest grew and what you want to study next. Swap in each school’s specific courses, labs or programmes.", tipZh: "写一个核心故事：兴趣如何形成、接下来想学什么。再为每所学校换上具体的课程、实验室或项目。" },
  why_school: { en: "Why this school", zh: "为什么选这所学校", tipEn: "Reuse the structure, not the content. Each answer needs its own research: name real courses, people or traditions and connect them to you.", tipZh: "可以沿用结构，但内容不能照搬。每所学校都要单独研究：写出真实的课程、人物或传统，并和你自己联系起来。" },
  community: { en: "Community & perspective", zh: "社区与视角", tipEn: "One community you belong to and what you give it can answer most of these. Adjust the ending to the school’s question.", tipZh: "一个你所属的群体、以及你为它做了什么，往往能回答这类大部分题目。结尾按各校问题调整。" },
  challenge: { en: "Challenge & growth", zh: "挑战与成长", tipEn: "Keep the setback short and spend most words on what you did and learned. Check it doesn’t repeat your personal statement.", tipZh: "困难部分写短，大部分篇幅写你怎么做、学到了什么。注意不要和主文书重复。" },
  activity: { en: "An activity that matters", zh: "最重要的一项活动", tipEn: "Pick the activity your list can’t fully explain. The same scene can be trimmed from 250 to 150 or 100 words.", tipZh: "选活动列表说不清的那一项。同一个场景可以从 250 词删到 150 或 100 词。" },
  curiosity: { en: "Curiosity & ideas", zh: "好奇心与想法", tipEn: "Collect two or three ideas you genuinely chase. Most of these prompts can share them.", tipZh: "准备两三个你真正着迷的想法，这类题目大多可以共用。" },
  identity: { en: "Background & identity", zh: "背景与身份", tipEn: "Your personal statement may already cover this. Add a new angle rather than repeating it.", tipZh: "主文书可能已经写到这一点。补充新的角度，而不是重复。" },
  additional_info: { en: "Additional information", zh: "补充说明", tipEn: "Usually optional. Use it for facts readers need (a gap, a circumstance), stated briefly.", tipZh: "通常为选答。用来简短说明读者需要知道的事实（如学业中断、特殊情况）。" },
  quick_take: { en: "Quick takes", zh: "简短回答", tipEn: "Very short answers. Write them fresh for each school — they’re quick and show personality.", tipZh: "非常短的回答。每所学校单独写，花时间不多，却能体现个性。" },
  other: { en: "Other prompts", zh: "其他题目", tipEn: "These don’t match a common pattern. Read each one carefully and plan it separately.", tipZh: "这些题目不属于常见类型。仔细阅读，单独规划。" },
};
