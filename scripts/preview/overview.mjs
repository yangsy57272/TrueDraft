const site = "https://yangsy57272.github.io/TrueDraft/";
const repo = "https://github.com/yangsy57272/TrueDraft";
const release = `${repo}/releases/tag/collegeatlas-v0.3.0`;
const writingRelease = `${repo}/releases/tag/essays-v0.2.0`;
const example = `${repo}/blob/main/docs/EXAMPLE_FEEDBACK.md`;

const translations = {
  en: {
    title: "TrueDraft and CollegeAtlas — Writing and application planning",
    description: "Explore TrueDraft, a bilingual college application planner and essay feedback tool. See the full desktop app in a visual walkthrough and download the desktop app.",
    skip: "Skip to content",
    language: "简体中文",
    release: "Latest desktop release",
    headline: "From “who am I?” to submitted applications",
    intro: "Follow a fictional student through the seven-step application journey in CollegeAtlas, formerly the comprehensive TrueDraft app.",
    download: "Download for desktop",
    platforms: "macOS, Windows, and Linux · AI feedback is optional",
    walkthroughAlt: "Three screens from the TrueDraft desktop app: Reach, Target and Safety college suggestions with the admit rate and score range behind each; today’s focus with up to three timed tasks; and essay feedback that quotes the student’s draft, with notes in Chinese.",
    fullSize: "See all seven steps in the full walkthrough",
    walkthroughNote: "Fictional student and essay. The feedback shown is TrueDraft’s prepared example, not a live AI response.",
    workflow: "From your shortlist to your next revision",
    features: [
      ["Build your college list", "Explore schools and programs across six application systems. See the evidence behind suggested Reach, Target, and Safety groupings, then choose your own labels."],
      ["Decide what to work on today", "Track deadlines, application costs, and essay requirements. The action centre suggests up to three ready tasks that fit the time you’ve set aside."],
      ["Revise with specific feedback", "Save and compare draft versions. AI feedback can point to an exact passage and suggest revision priorities, so you can decide what to change."],
    ],
    exampleStatus: "Development preview",
    exampleTitle: "What feedback on an everyday draft looks like",
    exampleIntro: "In the newest fictional example, a student helps a classmate decide how to reply in English. Their essay describes collecting expressions and debating how punctuation changes tone.",
    exampleFeedback: "The feedback asks the student to stay with one real exchange: what they thought at first, what their classmate heard differently, and what the student was still unsure about.",
    exampleLink: "Read the full illustrative draft and feedback",
    localTitle: "Your drafts stay on your device",
    localText: "The desktop app stores your drafts locally. If you enable a cloud AI provider, it receives the text you submit for feedback.",
    guide: "Installation and backup guide",
    notes: "Release notes",
    source: "Source on GitHub",
  },
  "zh-CN": {
    title: "TrueDraft 与 CollegeAtlas — 文书与大学申请规划",
    description: "通过截图了解中英双语大学申请工具 TrueDraft 的完整流程，并下载桌面版。",
    skip: "跳转到主要内容",
    language: "English",
    release: "最新桌面版",
    headline: "从「我是谁」到提交大学申请",
    intro: "跟随一位虚构学生，看看如何用CollegeAtlas（原完整版 TrueDraft） 完成大学申请的七个步骤。",
    download: "下载桌面版",
    platforms: "支持 macOS、Windows 和 Linux · 可选用 AI 反馈",
    walkthroughAlt: "TrueDraft 桌面版的三张截图：附录取率和成绩区间依据的冲刺、匹配、保底院校建议；最多三项限时任务的今日安排；以及引用学生原文、附中文说明的文书反馈。",
    fullSize: "查看完整七步导览",
    walkthroughNote: "学生和文书均为虚构。图中反馈为 TrueDraft 预先写好的示例，并非实时 AI 回复。",
    workflow: "从选校到修改文书",
    features: [
      ["建立选校名单", "查询六个申请体系的院校和专业，查看冲刺、匹配和保底分组的依据，并为自己的名单调整分组。"],
      ["安排今天的任务", "记录截止日期、申请费用和文书要求。行动中心会根据你预留的时间，推荐最多三项可以立即开始的任务。"],
      ["根据具体反馈修改文书", "保存并比较不同版本的草稿。AI 反馈可以定位到原文段落并给出修改建议，由你决定改什么。"],
    ],
    exampleStatus: "开发预览",
    exampleTitle: "一篇写日常经历的草稿，会收到怎样的反馈？",
    exampleIntro: "最新的虚构示例里，一位学生帮同学斟酌如何用英语回复消息。草稿写到他们收集日常表达、讨论标点如何改变语气。",
    exampleFeedback: "反馈建议选一个真实的交流片段写清楚：自己最初是怎么理解的，同学听出了什么不同的语气，还有哪些地方没有想明白。",
    exampleLink: "阅读完整示例草稿与反馈（英文）",
    localTitle: "草稿保存在你的设备上",
    localText: "桌面版把草稿保存在本机。如果启用云端 AI 服务，服务商会收到你主动提交以获取反馈的文字。",
    guide: "安装与备份指南",
    notes: "版本更新说明",
    source: "GitHub 源代码",
  },
};

/** Walkthrough images: a three-screen hero and the full seven-step board, per language. */
export const walkthroughFile = (kind, language) => `walkthrough-${kind}${language === "en" ? "" : `.${language}`}.jpg`;

export const overviewPages = [
  { language: "en", filename: "index.html" },
  { language: "zh-CN", filename: "overview.zh-CN.html" },
];

export function renderOverview(language) {
  const copy = translations[language];
  const alternate = overviewPages.find((page) => page.language !== language);
  const page = overviewPages.find((page) => page.language === language);
  const canonical = language === "en" ? site : site + page.filename;

  return `<!doctype html>
<html lang="${language}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${copy.description}">
  <meta name="theme-color" content="#f7f7f2">
  <meta name="referrer" content="no-referrer">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self'; img-src 'self'; base-uri 'none'; form-action 'none'">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${copy.title}">
  <meta property="og:description" content="${copy.description}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${site}social-preview.png">
  <title>${copy.title}</title>
  <link rel="canonical" href="${canonical}">
  <link rel="alternate" hreflang="en" href="${site}">
  <link rel="alternate" hreflang="zh-CN" href="${site}overview.zh-CN.html">
  <link rel="icon" href="./icon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="./overview.css">
</head>
<body>
  <a class="skip" href="#main">${copy.skip}</a>
  <header class="shell header">
    <a class="brand" href="./${page.filename === "index.html" ? "" : page.filename}"><img src="./icon.svg" width="32" height="32" alt="">TrueDraft / CollegeAtlas</a>
    <a href="./${alternate.filename === "index.html" ? "" : alternate.filename}" lang="${alternate.language}" hreflang="${alternate.language}">${copy.language}</a>
  </header>
  <main id="main" tabindex="-1">
    <section class="shell hero" aria-labelledby="title">
      <a class="eyebrow" href="${release}">${copy.release}</a>
      <h1 id="title">${copy.headline}</h1>
      <p class="intro">${copy.intro}</p>
      <a class="walkthrough" href="./${walkthroughFile("full", language)}">
        <img src="./${walkthroughFile("overview", language)}" width="2400" height="1068" alt="${copy.walkthroughAlt}">
        <span>${copy.fullSize}</span>
      </a>
      <p class="walkthrough-note">${copy.walkthroughNote}</p>
      <div class="actions">
        <a class="button primary" href="./writing.html">${language==="en"?"Free TrueDraft writing lab":"免费 TrueDraft 写作实验室"}</a>
        <a class="button" href="${writingRelease}">${language==="en"?"Download TrueDraft":"下载 TrueDraft"}</a>
        <a class="button" href="${release}">${language==="en"?"Download CollegeAtlas":"下载 CollegeAtlas"}</a>
      </div>
      <p class="platforms">${copy.platforms}</p>
    </section>
    <section class="shell workflow" aria-labelledby="workflow">
      <h2 id="workflow">${copy.workflow}</h2>
      <div class="features">
        ${copy.features.map(([title, description]) => `<article>
          <h3>${title}</h3>
          <p>${description}</p>
        </article>`).join("\n        ")}
      </div>
    </section>
    <section class="shell example" aria-labelledby="example">
      <div>
        <p class="eyebrow">${copy.exampleStatus}</p>
        <h2 id="example">${copy.exampleTitle}</h2>
      </div>
      <div>
        <p>${copy.exampleIntro}</p>
        <p>${copy.exampleFeedback}</p>
        <a href="${example}" hreflang="en">${copy.exampleLink}</a>
      </div>
    </section>
    <section class="shell local" aria-labelledby="local">
      <h2 id="local">${copy.localTitle}</h2>
      <p>${copy.localText}</p>
    </section>
  </main>
  <footer class="shell footer">
    <a href="${repo}/blob/main/docs/COLLEGEATLAS_DESKTOP.md">${copy.guide}</a>
    <a href="${release}">${copy.notes}</a>
    <a href="${repo}">${copy.source}</a>
  </footer>
</body>
</html>
`;
}
