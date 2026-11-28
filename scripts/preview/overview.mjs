const site = "https://yangsy57272.github.io/TrueDraft/";
const repo = "https://github.com/yangsy57272/TrueDraft";
const release = `${repo}/releases/tag/desktop-v0.2.0`;
const example = `${repo}/blob/a58ceee4ef71d8861950f72acce3843f6c9c320d/docs/EXAMPLE_FEEDBACK.md`;

const translations = {
  en: {
    title: "TrueDraft — College application planner and essay coach",
    description: "Explore TrueDraft, a bilingual college application planner and essay feedback tool. See what’s new in v0.2.0, try the interactive demo, or download the desktop app.",
    skip: "Skip to content",
    language: "简体中文",
    release: "Latest release · v0.2.0",
    headline: "A clearer next step for your college applications.",
    intro: "TrueDraft brings your college shortlist, deadlines, budget, and essay drafts into one workspace. Get feedback in English or Simplified Chinese and revise in your own voice.",
    demo: "Try the interactive demo",
    download: "Download for desktop",
    platforms: "macOS, Windows, and Linux · AI feedback is optional",
    screenshotAlt: "TrueDraft’s application action centre showing priorities, available work time, and upcoming tasks",
    screenshotCaption: "The application action centre in TrueDraft.",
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
    localText: "The desktop app stores your drafts locally. If you enable a cloud AI provider, it receives the text you submit for feedback. The browser demo uses fictional data and works without an account or AI key.",
    guide: "Installation and backup guide",
    notes: "Release notes",
    source: "Source on GitHub",
  },
  "zh-CN": {
    title: "TrueDraft — 大学申请规划与文书反馈",
    description: "了解中英双语大学申请工具 TrueDraft，查看 v0.2.0 的更新、体验互动演示，或下载桌面版。",
    skip: "跳转到主要内容",
    language: "English",
    release: "最新发布 · v0.2.0",
    headline: "让大学申请的下一步更清楚。",
    intro: "在同一个工作台管理选校名单、截止日期、预算和文书草稿。你可以用简体中文或英文查看反馈，保留自己的表达方式。",
    demo: "打开互动演示",
    download: "下载桌面版",
    platforms: "支持 macOS、Windows 和 Linux · 可选用 AI 反馈",
    screenshotAlt: "TrueDraft 申请行动中心，显示优先事项、可用时间和待办任务",
    screenshotCaption: "TrueDraft 的申请行动中心。",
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
    localText: "桌面版把草稿保存在本机。如果启用云端 AI 服务，服务商会收到你主动提交以获取反馈的文字。网页演示使用虚构数据，无需账号或 AI 密钥。",
    guide: "安装与备份指南",
    notes: "版本更新说明",
    source: "GitHub 源代码",
  },
};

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
    <a class="brand" href="./${page.filename === "index.html" ? "" : page.filename}"><img src="./icon.svg" width="32" height="32" alt="">TrueDraft</a>
    <a href="./${alternate.filename === "index.html" ? "" : alternate.filename}" lang="${alternate.language}" hreflang="${alternate.language}">${copy.language}</a>
  </header>
  <main id="main" tabindex="-1">
    <section class="shell hero" aria-labelledby="title">
      <div>
        <a class="eyebrow" href="${release}">${copy.release}</a>
        <h1 id="title">${copy.headline}</h1>
        <p class="intro">${copy.intro}</p>
        <div class="actions">
          <a class="button primary" href="./demo.html">${copy.demo}</a>
          <a class="button secondary" href="${release}">${copy.download}</a>
        </div>
        <p class="platforms">${copy.platforms}</p>
      </div>
      <figure>
        <img class="screenshot" src="./application-centre.png" width="1440" height="1000" alt="${copy.screenshotAlt}">
        <figcaption>${copy.screenshotCaption}</figcaption>
      </figure>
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
    <a href="${repo}/blob/main/docs/DESKTOP.md">${copy.guide}</a>
    <a href="${release}">${copy.notes}</a>
    <a href="${repo}">${copy.source}</a>
  </footer>
</body>
</html>
`;
}
