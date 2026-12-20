import { promptEvidence } from "./prompt-evidence";
import { classifyPrompt, PROMPT_TYPE_COPY } from "./essay-reuse";
import { countCharacters, countWords } from "./wordcount";

export type WritingLimit = { limit: number | null; unit: "words" | "characters" | null; limitText?: string | null };
export type CoachingInput = WritingLimit & { prompt: string; school?: string | null; requirement?: string | null; notes?: string | null };
type Copy = { en: string; zh: string };
const copy = (en: string, zh: string): Copy => ({ en, zh });
const sections = (a: Copy, b: Copy, c: Copy, weights: [number, number, number] = [25, 50, 25]) =>
  [a, b, c].map((label, i) => ({ label, weight: weights[i] }));

const plans = {
  why_school: sections(copy("Your learning goal and preparation", "你的学习目标与准备"), copy("Verified opportunity and how you would use it", "已核实的学校资源及你的使用计划"), copy("What you would contribute or explore next", "预期贡献或下一步探索")),
  why_major: sections(copy("A question or experience that sparked the interest", "引发兴趣的问题或经历"), copy("What you did to explore it and what you discovered", "你如何探索、发现了什么"), copy("The next question and academic direction", "下一步问题与学术方向")),
  community: sections(copy("One community and your relationship to it", "一个群体及你与它的关系"), copy("Your own action, interaction and concrete contribution", "你的行动、互动与具体贡献"), copy("What you learned and would bring forward", "你学到什么、如何延续")),
  challenge: sections(copy("The situation and what was at stake", "情境与困难所在"), copy("Your decisions, actions and their outcome", "你的决定、行动与结果"), copy("How your thinking or behaviour changed", "你的思考或行为有何变化"), [20, 50, 30]),
  activity: sections(copy("Activity and the moment that mattered", "活动及关键时刻"), copy("Your responsibilities, choices and evidence of impact", "你的职责、选择及影响证据"), copy("Why it matters to you now", "它为何对现在的你重要")),
  curiosity: sections(copy("The specific idea or question", "具体想法或问题"), copy("A real moment of investigation, experiment or discovery", "真实的调查、实验或发现"), copy("An unresolved question and why it matters", "尚未解决的问题及其意义")),
  identity: sections(copy("A specific experience or detail from your background", "背景中的具体经历或细节"), copy("How it shaped a choice, relationship or perspective", "它如何影响选择、关系或视角"), copy("What that perspective adds today", "这一视角今天带来的价值")),
  additional_info: sections(copy("The missing fact or circumstance", "需要补充的事实或情况"), copy("The relevant dates, impact and context", "相关时间、影响与背景"), copy("Any current update the reader needs", "读者需要知道的当前进展"), [25, 55, 20]),
  quick_take: sections(copy("A direct answer", "直接回答"), copy("One distinctive detail if space permits", "空间允许时加一个独特细节"), copy("A short reason if requested", "如题目要求，简述原因"), [60, 30, 10]),
  other: sections(copy("Your direct answer to the central task", "直接回答核心任务"), copy("Specific evidence or developed reasoning", "具体证据或深入推理"), copy("The implication or reflection requested", "题目要求的意义或反思")),
  dialogue: sections(copy("The real disagreement and why it mattered", "真实分歧及其重要性"), copy("What you did to listen, explain or reconsider", "你如何倾听、表达或重新思考"), copy("What you learned and what changed", "你学到了什么、有何改变")),
  gratitude: sections(copy("Address the person and name the moment", "直接称呼对方并点明时刻"), copy("Explain what they did and its effect", "对方做了什么及其影响"), copy("Express specific gratitude in your own voice", "用自己的声音表达具体感谢")),
  roommate: sections(copy("A real habit or everyday detail", "一个真实习惯或日常细节"), copy("What sharing a space with you might be like", "与你共同生活会是什么样"), copy("A warm, genuine closing", "自然、真诚的结尾")),
  creative: sections(copy("Set up your original idea or premise", "提出自己的创意或设定"), copy("Develop it through concrete examples and reasoning", "用具体例子与推理发展创意"), copy("Follow through to a surprising implication", "推导出有启发的结论")),
  list: sections(copy("Choose the requested number of items", "选出题目要求的条目数量"), copy("Check each item's accuracy and distinctiveness", "确认每项准确且有区别"), copy("Use the requested list or field format", "遵循列表或分栏格式")),
};

const special = {
  dialogue: copy("Dialogue and disagreement", "对话与分歧"), gratitude: copy("Gratitude note", "感谢信"), roommate: copy("Roommate note", "室友短文"), creative: copy("Creative response", "创意写作"), list: copy("List or short fields", "列表或简短栏目"),
};

// These are original teaching exercises keyed to the school and task, rather than claims about
// admissions preferences. All factual university references must come from the applicant's sources.
const schoolExercises: { school: RegExp; prompt?: RegExp; advice: Copy }[] = [
  { school: /national university of singapore|\bnus\b/i, prompt: /setback|failed|failure/i, advice: copy("Use one failed first attempt, the specific change you made and the later outcome. Use the short character budget to show what you learned.", "用一次失败的尝试、具体调整与后续结果，在字符限制内展现所得。") },
  { school: /national university of singapore|\bnus\b/i, prompt: /accomplishment|achievement|proud/i, advice: copy("Choose an achievement with a clear personal role. If the question names a value, connect it to one decision you made.", "选择个人角色清晰的成果。若题目要求价值观，用自己的一个真实决定来体现。") },
  { school: /national university of singapore|\bnus\b/i, advice: copy("Plan each short response independently, with one central example. Check the character limit for that response and keep the portfolio information verifiable.", "每个短答独立规划一个核心例子，核对各自字符限制，并确保资料可证实。") },
  { school: /trinity college|university of toronto/i, advice: copy("Use a different example for each applicant-profile question. For teamwork, name your own contribution; for reflection, identify the decision or learning that followed.", "各 Applicant Profile 题目使用不同实例。团队题明确个人贡献，反思题写清后续决定或认识。") },
  { school: /florida state/i, prompt: /course|major/i, advice: copy("Identify both fields, the actual course you imagine and how students would connect the disciplines. Verify any FSU-specific resource or programme feature you mention.", "明确两个学科、想设计的课程以及学生如何跨学科联系。核实提及的 FSU 资源或项目。") },
  { school: /naval academy/i, advice: copy("Plan the motivations and the personal experience as two distinct parts within the combined limit. Make the service commitment and lesson personal and concrete.", "在共享篇幅内分别规划申请动机与个人经历，具体解释服役承诺与所得。") },
  { school: /smith college|mount holyoke/i, prompt: /community|residential|belong/i, advice: copy("Show both sides of the relationship: what you have actually contributed and what you are ready to learn from others in a new community.", "展现关系的双向性：你实际贡献过什么，以及愿意从新群体的其他人那里学到什么。") },
  { school: /drexel/i, advice: copy("For the selected creative programme, connect a real piece of work or observation to what you want to develop next. Check the portfolio and writing instructions separately.", "结合实际作品或观察，说明在所选创意专业希望进一步发展的能力，分别核对作品集和文书要求。") },
  { school: /harvard/i, prompt: /disagree/i, advice: copy("Separate the opinion you held from how you treated the other person. Include a concrete exchange and the insight it produced.", "把你的观点与对待对方的方式分开写，记录一次具体交流和由此产生的认识。") },
  { school: /harvard/i, prompt: /education|contribut/i, advice: copy("Pair a past choice with a future action. In a short answer, one developed connection carries more weight than several broad ambitions.", "把过去的一次选择与未来的一项行动相连。短篇中，一条深入的联系比多个宏大目标更有效。") },
  { school: /stanford/i, prompt: /roommate/i, advice: copy("Read your note aloud as if a roommate were meeting you for the first time. Trade a résumé item for an ordinary detail that invites conversation.", "想象室友首次见到你，朗读这封信。用一个能开启交流的生活细节替换简历式成就。") },
  { school: /stanford/i, prompt: /learning|curious/i, advice: copy("Make the moment of discovery visible: a question, a failed attempt, a new source or a surprising result. End with the next thing you want to understand.", "展现发现过程：疑问、失败的尝试、新资料或意外结果。结尾写下一步还想弄懂什么。") },
  { school: /massachusetts institute|\bmit\b/i, advice: copy("Give each short answer a different job in the application. Use a specific decision or example and keep explanations proportional to the available space.", "让每条短文承担不同任务。用具体决定或实例，并根据有限篇幅控制解释长度。") },
  { school: /uchicago|university of chicago/i, prompt: /metaphor|olympic|origami|thought|acronym|adventure/i, advice: copy("Test your imaginative premise using two examples. Identify where the analogy breaks, then follow one surprising consequence to its conclusion.", "用两个实例检验创意设定，找出类比的边界，再推导一个有趣后果。") },
  { school: /columbia/i, prompt: /list the titles|resources and outlets/i, advice: copy("Build an accurate list of things you actually encountered outside class. Choose distinct sources and follow the list-format directions in the application.", "列出你课外真正接触的资源，确保各项有区别，并遵循申请系统的列表格式。") },
  { school: /columbia/i, prompt: /disagree|debates/i, advice: copy("Write down the other person's view fairly before planning your own response. The learning should emerge from a real interaction.", "先公平地记录对方的观点，再规划自己的回应。反思应来自真实互动。") },
  { school: /cornell/i, advice: copy("Check the college and major named in this prompt against your application choice. Identify a question you genuinely want to pursue, then verify the relevant academic opportunity on that college's page.", "核对题目中的学院和专业是否与你的申请选择一致。找出真正想探究的问题，并在对应学院官网核实相关资源。") },
  { school: /pennsylvania|\bpenn\b/i, prompt: /thank-you|thank you|gratitude/i, advice: copy("Name an action the recipient may not realize mattered, its effect on your life, and a direct expression of thanks. Read it as a real note.", "写出对方可能没想到有意义的一件事、它带来的影响和直接的感谢，像一封真正的便条。") },
  { school: /pennsylvania|\bpenn\b/i, prompt: /program|college|wharton|nursing|engineering/i, advice: copy("Verify the school or coordinated degree for this question. For a dual degree, explain why the two disciplines belong together in your own problem or goal.", "核实此题对应的学院或联合学位。若为双学位，说明两个学科如何共同服务你自己的问题或目标。") },
  { school: /brown/i, prompt: /class|teach|curios|learn/i, advice: copy("Turn the interest into a question you would investigate, a resource you would use and a connection you would make across perspectives. Verify curricular details separately.", "把兴趣转化为一个研究问题、一项可使用的资源和跨视角的联系，另行核实课程信息。") },
  { school: /duke/i, prompt: /match|trinity|pratt|impression/i, advice: copy("Connect your own goal to the undergraduate school you selected and one specific opportunity you can verify. Explain an action you would take there.", "将你的目标与所选本科学院及一项已核实的机会相连，说明你会如何行动。") },
  { school: /dartmouth/i, prompt: /attract|fit/i, advice: copy("For this short school-fit answer, allocate one sentence to your goal and the rest to one or two verified features and your intended participation.", "这道短篇校情题用一句话说明目标，其余空间用于一两项已核实的资源和你的参与计划。") },
  { school: /yale/i, prompt: /academic|idea|topic/i, advice: copy("Start from a precise question that genuinely excites you. Make sure it relates to the academic areas you selected rather than listing courses.", "从一个真正令你兴奋的明确问题入手，确认它与所选学术领域相关，避免只罗列课程。") },
  { school: /california[- ,]|university of california/i, advice: copy("Treat the UC personal insight questions as a portfolio of different evidence. Check which choices you intend to answer and avoid using the same main example in every response.", "把 UC PIQ 当作一组互补证据。确认自己的选答题目，避免每篇都使用同一个主要事例。") },
  { school: /waterloo/i, advice: copy("Check that the AIF applies to your programme. A 150-word response needs concise action, outcome and reflection; map each question part before trimming.", "先确认专业是否需要 AIF。150 词短答应简练呈现行动、结果与反思；删减前逐项对应题目。") },
  { school: /british columbia|\bubc\b/i, advice: copy("Select an experience you can describe accurately and a suitable referee who knows it. Confirm which personal-profile fields your degree actually requires.", "选择能准确描述的经历及熟悉它的合适推荐人，核实所选学位实际要求的个人资料栏目。") },
  { school: /pitzer/i, advice: copy("Pick one concrete value or college-fit argument. Show what you did, how it relates to the question, and what you want to do next.", "聚焦一个具体价值观或学校匹配理由，说明你的行动、它与题目的联系以及下一步计划。") },
  { school: /olin college/i, advice: copy("Start with a problem you have encountered and the people it affects. Connect a skill you want to develop to a plausible action for those people.", "从真实遇到的问题及受影响的人出发，把想培养的工程能力与可行的实际行动联系起来。") },
  { school: /hong kong/i, advice: copy("If this is a shared statement across programme choices, identify a consistent intellectual motivation and use specific preparation for each relevant choice. Confirm the route and separate programme requirements.", "如果多个专业共用一篇陈述，找出一致的学术动机，用具体准备证明各相关选择，并核实申请途径及单独要求。") },
];

export function buildCoachingPlan(input: CoachingInput) {
  const text = input.prompt;
  const original = classifyPrompt(text, input);
  const key = /disagree|opposing (?:view|perspective)|difference of opinion|treated unfairly|respectful disagreement/i.test(text) ? "dialogue"
    : /thank-you note|thank you note|express gratitude/i.test(text) ? "gratitude"
    : /(?:note|letter) to your .*roommate|roommates might like to know/i.test(text) ? "roommate"
    : /list (?:the titles|five things|up to \w+)|three words|structured activity section/i.test(text) ? "list"
    : /university of chicago|uchicago/i.test(input.school ?? "") && /metaphor|olympic|origami|thought|acronym|adventure/i.test(text) ? "creative"
    : original;
  const label = key in special ? special[key as keyof typeof special] : copy(PROMPT_TYPE_COPY[original].en, PROMPT_TYPE_COPY[original].zh);
  const details = schoolExercises.find(item => item.school.test(input.school ?? "") && (!item.prompt || item.prompt.test(text)))?.advice;
  const perItem = /\beach\b|\bper (?:word|item|response)\b/i.test(input.limitText ?? "");
  const match = /(?:^|\s)(\d[\d,]*)\s*[-–—]\s*(\d[\d,]*)\s*(?:words|characters)\b/i.exec(input.limitText ?? "");
  const minimum = match && !/suggested|approx/i.test(input.limitText ?? "") ? Number(match[1].replaceAll(",", "")) : null;
  const target = input.limit != null && input.unit && !perItem ? input.limit : null;
  let allocated = 0;
  const outline = plans[key].map((section, i) => {
    const budget = target == null ? null : i === 2 ? target - allocated : Math.floor(target * section.weight / 100);
    allocated += budget ?? 0;
    return { ...section, budget };
  });
  // Keep the original task clauses visible. This is a reading aid, never an automatic judgement of coverage.
  const clauses = text.match(/[^.!?\n]+\?/g)?.map(s => s.trim()).filter(Boolean).slice(0, 6) ?? [];
  return { label, details, outline, evidence: promptEvidence(text), clauses: clauses.length > 1 ? clauses : [], perItem, minimum, target, unit: input.unit };
}

export function measureDraft(text: string, input: WritingLimit) {
  const words = countWords(text);
  const characters = countCharacters(text);
  const perItem = /\beach\b|\bper (?:word|item|response)\b/i.test(input.limitText ?? "");
  const total = input.unit === "characters" ? characters : words;
  return { words, characters, total, remaining: input.limit != null && input.unit && !perItem ? input.limit - total : null, perItem };
}

/** A previously stored character-limit suffix can be recovered without changing the essay schema. */
export function customWritingLimit(prompt: string, wordLimit: number | null): WritingLimit {
  if (wordLimit) return { limit: wordLimit, unit: "words", limitText: `${wordLimit} words` };
  const suffix = /\((?:up to |max(?:imum)?\.?\s*)?(\d[\d,]*)\s*characters( each)?\)\s*$/i.exec(prompt);
  if (suffix) return { limit: Number(suffix[1].replaceAll(",", "")), unit: "characters", limitText: `${suffix[1]} characters${suffix[2] ?? ""}` };
  return { limit: null, unit: null, limitText: null };
}

export function coachingGuidance(input: CoachingInput) {
  const plan = buildCoachingPlan(input);
  const shortAnswer = plan.label.en === "Quick takes" || (input.unit === "characters" && input.limit != null && input.limit <= 350);
  return [
    `Writing task: ${plan.label.en}.`,
    "Ask the student to map each explicit question or instruction to their own evidence. Prioritize uncovered parts and confirm the actual route and limits in the application.",
    ...(shortAnswer
      ? ["For a short answer, a direct, specific response may be complete. Treat extra explanations, examples, or structure as optional unless explicitly asked. A hypothetical idea needs no prior experience or supporting proof unless the question requires it."]
      : plan.outline.map(p => p.label.en + (p.budget != null ? ` (suggested ${p.budget} ${plan.unit})` : ""))),
    plan.details?.en,
    ...new Set(plan.evidence.flatMap(task => task.prompts.map(item => item.evidence.en + " " + item.review.en))),
    "Use the outline as a flexible planning exercise. Do not invent campus details or supply completed prose. Verify school-specific claims from the student's evidence.",
  ].filter(Boolean).join("\n");
}

/** Surface exact references to other schools for a student's manual copy/reuse review. */
export function otherSchoolMentions(draft: string, names: string[]) {
  const normalized = draft.normalize("NFKC").toLowerCase().replace(/\s+/g, " ");
  return [...new Set(names)].filter(name => {
    const value = name.normalize("NFKC").toLowerCase().replace(/\s+/g, " ").trim();
    if (value.length < 5) return false;
    const escaped = value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`(?:^|[^\\p{L}\\p{N}])${escaped}(?:$|[^\\p{L}\\p{N}])`, "u").test(normalized);
  });
}
