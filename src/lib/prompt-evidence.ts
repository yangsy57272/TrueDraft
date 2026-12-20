type Copy = { en: string; zh: string };
const copy = (en: string, zh: string): Copy => ({ en, zh });
type Rule = { pattern: RegExp; evidence: Copy; review: Copy };

// Teaching questions are original and independent of any school's unpublished evaluation criteria.
const hypotheticalCourse = /\b(?:if you could|would you|you would)\b.{0,60}\bteach\b.{0,40}\b(?:course|class)\b/i;
const courseExercise = {
  evidence: copy("Choose the course you would actually be excited to teach. What would its title or central idea be? If there is room, add one activity students would try.", "选出你真正想教授的课程。课程名称或核心想法是什么？如果还有篇幅，可补充学生会尝试的一种活动。"),
  review: copy("A clear course title or idea answers the question. Add a syllabus, rationale or outcomes only if the prompt explicitly asks for them.", "一个明确的课程名称或想法即可回应题目。仅在题目明确要求时补充大纲、理由或学习成果。"),
};
const rules: Rule[] = [
  { pattern: /not (?:yet )?(?:captured|included|represented)|not otherwise|elsewhere in your application|application as a whole|anything else|another dimension|might not know|haven.t had a chance to share|other application sections/i, evidence: copy("Review your activities, main statement and other supplements. What meaningful detail is still missing?", "回顾活动、主文书及其他补充题。还有哪个有意义的细节没被呈现？"), review: copy("Avoid duplicating information already clear elsewhere unless you add context.", "避免重复已清楚的信息，除非能补充新背景。") },
  { pattern: /joy|just for fun|nerdy side|favorite|favourite|talk about for hours|theme song|best movie|snack|tv show|dream trip|travel anywhere|thoughts eat/i, evidence: copy("Choose the honest, distinctive answer that first comes to mind. What specific detail makes it yours?", "先选自己真实、有辨识度的回答，哪个细节能体现是你的选择？"), review: copy("Follow the short-answer format and give a reason only if requested or useful within the limit.", "遵循短答格式，仅在题目要求或篇幅允许且有意义时解释。") },
  { pattern: /first learn about|first heard|how did you discover/i, evidence: copy("Recall the first actual encounter with this institution and, if asked, what kept you interested afterwards.", "回想第一次真实了解这所学校的途径，若题目要求，写清后来什么让你继续感兴趣。"), review: copy("Keep the starting point factual and distinguish it from later research.", "准确描述初次接触，并与后续研究区分。") },
  { pattern: /introduce yourself|yourself in|what.{0,25}know about you/i, evidence: copy("Choose two ordinary details or habits that another person would genuinely recognize about you.", "选出两个熟悉你的人真正会认同的生活细节或习惯。"), review: copy("Use a natural voice and follow the form's specified length and audience.", "用自然的表达，符合指定篇幅及读者。") },
  { pattern: /last (?:two |three )?summers|spend your summer|spent your time/i, evidence: copy("Make a short chronological list of the actual activities or responsibilities for each requested period.", "按时间顺序列出每个指定时段的真实活动或责任。"), review: copy("Cover every period and verify dates; use compact details.", "逐一回应各时段并核实时间，用精简细节。") },
  { pattern: /portfolio|piece of (?:work|art)|making the piece|creative process/i, evidence: copy("Choose the actual work. Record your idea, a technique or material choice and what you changed during the process.", "选出真实作品，记录创作想法、技术或材料选择及过程中做出的调整。"), review: copy("Explain how your intention influenced the making, and match the submitted work.", "写清创作意图如何影响过程，并与提交作品相符。") },
  { pattern: /faith|personal meaning of a name|what.{0,30}important to you|something important|influenced your life/i, evidence: copy("Identify the value, belief or detail and recall one actual choice or moment it influenced.", "明确价值观、信念或细节，回想它影响的一次真实选择或时刻。"), review: copy("Connect the meaning to action and explain it in your own terms.", "将意义与行动相连，用自己的方式表达。") },
  { pattern: /new skill|want to learn|would like to learn|dream job|profession|reasons for choosing|intrigue|life event|prepared you/i, evidence: copy("What specific ability, field or experience is relevant? Record the reason and one concrete preparation or action.", "哪个具体技能、领域或经历与题目相关？记录理由及一个具体准备或行动。"), review: copy("Make the connection between your existing preparation and the ability or direction requested.", "明确现有准备与题目所问能力或方向之间的联系。") },
  { pattern: /disagree|opposing|different (?:view|opinion|perspective)|conflict|debate/i, evidence: copy("What did each person believe, and what did you actually say or do?", "双方各自的观点是什么？你实际说了什么、做了什么？"), review: copy("Represent the other position fairly and show your response.", "公平呈现对方观点，写清你的回应。") },
  { pattern: /learned|what did you learn|lesson|changed|growth|reflect(?:ion)?|reconsider|what would you do differently/i, evidence: copy("What did you learn, and which moment helped you understand it? If a belief, habit or decision changed, describe that honestly.", "你学到了什么？哪个时刻让你有此认识？如果信念、习惯或决定发生改变，如实记录。"), review: copy("Support the change with an example of later thinking or behaviour, if you have one.", "如有真实例子，用后续思考或行为证明变化。") },
  { pattern: /why|motivates?|motivations?|interest|excite|draws? you|passion|curios/i, evidence: copy("Name the precise interest or motive. What real experience made it matter to you?", "明确兴趣或动机。哪段真实经历让它对你产生意义？"), review: copy("Connect the reason to your own experience or thinking.", "理由应与个人经历或思考相连。") },
  { pattern: /why.{0,70}(?:college|university|school)|fit|attract|opportunit|curricul|campus|at (?:our|the) university|academic environment|resources/i, evidence: copy("Which verified school resource fits your particular goal? Record its official page and the action you could take.", "哪个已核实的学校资源与你的具体目标吻合？记录官网链接及你可以采取的行动。"), review: copy("Explain the connection, check access and avoid unsupported campus claims.", "解释关联、核对使用条件，避免未经证实的学校信息。") },
  { pattern: /major|academic (?:field|area|interest)|discipline|course|subject|study|research|investigat/i, evidence: copy("What question or problem do you want to explore? Record something you already tried and the next step.", "你想探究什么问题？记录已尝试的行动及下一步。"), review: copy("Connect your preparation to the subject; verify any named course or programme.", "将已有准备与学科相连，核实引用的课程或专业。") },
  { pattern: /design|invent|create|teach|interdisciplin|imagin|hypothetic|if you could/i, evidence: copy("Define your original idea, who or what it affects, and a concrete example of how it would work.", "界定创意、影响对象，并用具体例子解释它如何实现。"), review: copy("Explain why this idea matters and develop its implications within the requested format.", "解释创意的意义，并在规定格式内展开其影响。") },
  { pattern: /contribut|impact|make a difference|benefit|serve|help(?:ed|ing)? (?:others|another person)|assistance|leadership|leader/i, evidence: copy("Who was affected, what was your own role and what did you observe as a result?", "谁受到影响？你自己的角色是什么？观察到什么真实结果？"), review: copy("Distinguish your actions from the group's work and support any result you claim.", "区分个人行动与集体成果，并为结果提供依据。") },
  { pattern: /community|belong|collaborat|team|together|relationships?|roommate/i, evidence: copy("Choose one meaningful relationship or group. How did you interact, give and receive?", "选择一个有意义的关系或群体。你如何互动、付出及获得？"), review: copy("Show the relationship in action, including its effect on you when asked.", "用具体互动展现关系，若题目要求，写清它对你的影响。") },
  { pattern: /challenge|obstacle|barrier|fail|setback|difficult|problem|adversity|struggle|unexpected/i, evidence: copy("What was at stake, what options did you have and which decision did you make?", "困难涉及什么？有哪些选择？你作出了怎样的决定？"), review: copy("Make the sequence and your agency visible; keep the severity factual.", "写清事情的过程及主动选择，客观描述困难。") },
  { pattern: /experience|moment|activity|involvement|example|accomplishment|achievement|responsibilit|initiative/i, evidence: copy("Record one actual moment: when, where, what you did and one observable detail.", "记录一个真实时刻：时间、地点、你的行动及一个可观察的细节。"), review: copy("Use a specific example and clarify your role.", "用具体例子说明你自己的角色。") },
  { pattern: /background|identity|perspective|culture|family|lived|values?|belief/i, evidence: copy("Which part of your background or value shaped a particular choice, routine or perspective?", "哪部分背景或价值观影响了你的具体选择、习惯或视角？"), review: copy("Explain its personal meaning and share only what you are comfortable sharing.", "解释个人意义，只分享自己愿意公开的内容。") },
  { pattern: /thank|gratitude|appreciat/i, evidence: copy("What did this person do, and what specific effect did it have on you?", "对方做了什么？这件事产生了什么具体影响？"), review: copy("Address the person directly in a natural voice.", "以自然的声音直接写给对方。") },
  { pattern: /future|goals?|aspirations?|hope|plans?|career|after college|would you/i, evidence: copy("What plausible next action follows from your real preparation or interests?", "结合真实准备或兴趣，你下一步能采取什么可行行动？"), review: copy("Make the link between your past evidence and future intention explicit.", "明确过去的素材和未来计划之间的联系。") },
  { pattern: /\b(?:list|select|choose|titles|items|each|field|upload|submit|(?:three|five|two) words)\b|record.{0,35}video/i, evidence: copy("What items, number of choices or submission format does the application request? Prepare them separately.", "正式申请要求哪些条目、选答数量或提交格式？分别准备。"), review: copy("Check every field or item against the actual instructions.", "对照正式要求逐项核对。") },
  { pattern: /additional|circumstances|explain|context|gap/i, evidence: copy("What fact needs explaining, and what date, example or circumstance would clarify it?", "需要说明什么事实？哪个日期、例子或背景能说清楚？"), review: copy("Keep the explanation relevant and proportional to the question.", "确保解释与问题相关，并符合篇幅。") },
];

const fallback = {
  evidence: copy("In your own words, what is this part asking? Write a direct answer and one detail or reason you can support.", "用自己的话概括此部分的要求，写下直接回答和一个可以证实的细节或理由。"),
  review: copy("Find the sentence, field or example that answers this instruction in your draft.", "在草稿中找到回应此项要求的句子、栏目或例子。"),
};

export function promptEvidence(prompt: string) {
  const text = prompt.replace(/\s*\((?:up to |max(?:imum)?\.?\s*)?\d[\d,]*\s*characters(?: each)?\)\s*$/i, "").trim();
  const clauses = text.split(/(?<=[?!])\s+|(?<=\.)\s+(?=(?:[A-Z]|\d))|\n+|;\s+(?=\w)/)
    .map(part => part.trim()).filter(Boolean);
  // Instructions after the eighth are retained in a final combined excerpt.
  const parts = clauses.length <= 8 ? clauses : [...clauses.slice(0, 7), clauses.slice(7).join(" ")];
  return (parts.length ? parts : [text]).map((excerpt, index) => {
    const matches = hypotheticalCourse.test(excerpt) ? [courseExercise] : rules.filter(rule => rule.pattern.test(excerpt)).slice(0, 3);
    const prompts = matches.length ? matches : [fallback];
    return { id: index + 1, excerpt, prompts: prompts.map(({ evidence, review }) => ({ evidence, review })) };
  });
}
