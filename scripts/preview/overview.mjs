import { readFileSync } from "node:fs";

const version = JSON.parse(readFileSync(new URL("../../package.json", import.meta.url), "utf8")).version;
const repo = "https://github.com/yangsy57272/TrueDraft";
const site = "https://yangsy57272.github.io/TrueDraft/";
const release = `${repo}/releases/latest`;
export const walkthroughFile = (kind, language) => `walkthrough-${kind}${language === "en" ? "" : `.${language}`}.jpg`;
export const overviewPages = [
  { language: "en", filename: "index.html" },
  { language: "zh-CN", filename: "overview.zh-CN.html" },
];

export function renderOverview(language) {
  const zh = language === "zh-CN";
  const say = (en, cn) => zh ? cn : en;
  const title = say("TrueDraft — Free personal statement and supplemental essay writing studio", "TrueDraft — 免费主文书与补充文书写作工作台");
  const description = say(
    "Free open-source college essay writing studio. Practice personal statements, explore school-specific supplemental prompts, read annotated model essays and organize private drafts in English or Chinese.",
    "免费开源中英双语申请文书工作台。学习主文书写作、搜索各校补充文书题目、阅读原创示例与逐段解析，并管理私人素材与草稿。",
  );
  const canonical = site + (zh ? "overview.zh-CN.html" : "");
  const heroFile = `writing-workspace${zh ? ".zh-CN" : ""}.jpg`;
  const features = [
    [say("17 guided exercises", "17 项实操练习"), say("Find real material, choose a structure and practice editing.", "挖掘真实素材、选择结构并练习修改。")],
    [say("11 annotated model essays", "11 篇示例文书"), say("Read original fictional examples with paragraph-level notes.", "阅读原创虚构示例及逐段讲解。")],
    [say("Private essay workspace", "私人文书工作台"), say("Keep school prompts, notes, drafts and edit history locally. Search and browse your material by category and page.", "在本地保存选校题目、素材、草稿和修改记录，分类、搜索并分页浏览资料。")],
  ];
  const cards = [
    [heroFile, say("Writing workspace","写作工作台"), say("Browse drafts and saved material.","浏览草稿与素材。")],
    ["school-discovery.jpg", say("Schools and supplemental essays", "选校与补充文书"), say("Search by school name or prompt coverage, build your writing list and open each prompt's coaching workspace.", "按校名或题库覆盖状态搜索，建立文书清单，进入每道题的辅导工作区。截图为英文界面。")],
    ["essay-workspace.jpg", say("Personal statement and essay editor", "主文书与文书编辑器"), say("Keep track of the original prompt, draft, word budget and revision tools.", "同时查看原题、草稿、字数和修改工具。截图为英文界面。")],
    [zh ? "writing-workspace.jpg" : "writing-workspace.zh-CN.jpg", say("Simplified Chinese writing workspace", "英文文书工作台"), say("Switch between English and Simplified Chinese and see saved material counts at a glance.", "支持中英文界面切换，并在工作台查看私人资料数量。")],
    ["writing-lab.jpg", say("Writing lab and practical exercises", "写作实验室与实操练习"), say("Practice specific techniques with guided exercises and downloadable worksheets.", "通过步骤引导和可下载的练习笔记学习写作技巧。截图为英文界面。")],
  ];
  const structured = JSON.stringify({
    "@context": "https://schema.org", "@type": "SoftwareApplication", name: "TrueDraft",
    description, url: canonical, applicationCategory: "EducationalApplication", softwareVersion: version,
    operatingSystem: "Windows, macOS, Linux", isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    downloadUrl: release, inLanguage: language, image: site + heroFile, license: repo + "/blob/main/LICENSE",
  });
  return `<!doctype html>
<html lang="${language}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="description" content="${description}">
  <meta name="theme-color" content="#f7f7f1">
  <meta name="referrer" content="no-referrer">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:locale" content="${zh ? "zh_CN" : "en_US"}">
  <meta property="og:locale:alternate" content="${zh ? "en_US" : "zh_CN"}">
  <meta property="og:image" content="${site}social-preview.png">
  <meta property="og:image:width" content="1280">
  <meta property="og:image:height" content="640">
  <meta property="og:image:alt" content="TrueDraft · personal statements, supplemental essays and guided writing practice">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${title}">
  <meta name="twitter:description" content="${description}">
  <meta name="twitter:image" content="${site}social-preview.png">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; base-uri 'none'; form-action 'none'">
  <script type="application/ld+json">${structured}</script>
  <title>${title}</title>
  <link rel="canonical" href="${canonical}">
  <link rel="alternate" hreflang="en" href="${site}">
  <link rel="alternate" hreflang="zh-CN" href="${site}overview.zh-CN.html">
  <link rel="alternate" hreflang="x-default" href="${site}">
  <link rel="stylesheet" href="./overview.css">
  <link rel="icon" href="./icon.png" type="image/png">
  <link rel="stylesheet" href="./library.css">
  <script type="module" src="./library.js"></script>
  <script defer src="./viewer.js"></script>
</head>
<body>
  <a class="skip" href="#main">${say("Skip to content", "跳转到主要内容")}</a>
  <header class="shell header">
    <a class="brand" href="${zh ? "./overview.zh-CN.html" : "./"}"><img src="./icon.png" width="32" height="32" alt="">TrueDraft</a>
    <nav class="header-links" aria-label="${say("Site navigation", "网站导航")}">
      <a href="#download">${say("Download", "下载")}</a><a href="#screens">${say("Screenshots", "界面")}</a>
      <a lang="${say("zh-CN", "en")}" hreflang="${say("zh-CN", "en")}" href="${zh ? "./" : "./overview.zh-CN.html"}">${say("简体中文", "English")}</a>
    </nav>
  </header>
  <main id="main" class="shell" tabindex="-1">
    <section class="hero hero-product">
      <div>
        <a class="eyebrow" href="${release}">${say("Desktop", "桌面版")} v${version}</a>
        <h1>${say("Start with a story <em>only you can tell.</em>", "写下<em>你的故事。</em>")}</h1>
        <p class="intro">${say("Personal statements and supplemental essays in one free bilingual writing studio. Learn through practical exercises, annotated examples and a private desktop workspace.", "主文书与补充文书共用的免费双语写作工作台。通过实操练习、逐段示例解析和私人桌面工作区学习写作。")}</p>
        <div class="actions">
          <a class="button primary" href="./writing.html">${say("Writing lab", "写作实验室")}</a>
          <a class="button" href="./supplements.html">${say("School prompt library", "各校文书题库")}</a>
          <a class="button" href="#download">${say("Download TrueDraft", "下载 TrueDraft")}</a>
        </div>
        <p class="platforms">${say("macOS, Windows and Linux. Writing practice works without an AI connection.", "支持 macOS、Windows 和 Linux。写作练习无需 AI 连接。")}</p>
      </div>
      <section id="essay-bank" class="library" aria-label="${say("Model essay library","示例文书库")}">
        <a href="./writing.html">${say("Writing lab","写作实验室")}</a>
      </section>
    </section>
    <section class="workflow" aria-labelledby="workflow">
      <h2 id="workflow">${say("Learn, plan and revise", "学习、规划与修改")}</h2>
      <div class="features">${features.map(([name, detail]) => `<article><h3>${name}</h3><p>${detail}</p></article>`).join("")}</div>
    </section>
    <section id="download" class="installer" aria-labelledby="download-title">
      <div>
        <h2 id="download-title">${say("Install TrueDraft", "安装 TrueDraft")}</h2>
        <p>${say("Open the macOS disk image and drag TrueDraft into Applications. Choose the package that matches your computer.", "打开 macOS 安装映像，将 TrueDraft 拖入应用程序。请选择适合电脑的安装包。")}</p>
        <div class="download-links">
          <a class="button primary" href="${release}/download/TrueDraft-macOS-arm64.dmg">${say("Mac · Apple Silicon", "Mac · Apple 芯片")}</a>
          <a class="button" href="${release}/download/TrueDraft-macOS-x64.dmg">${say("Mac · Intel", "Mac · Intel 芯片")}</a>
          <a class="button" href="${release}/download/TrueDraft-Windows-x64.exe">Windows x64</a>
          <a class="button" href="${release}/download/TrueDraft-Linux-x64.tar.gz">Linux x64</a>
          <a class="button" href="${release}/download/TrueDraft-Linux-arm64.tar.gz">Linux ARM64</a>
        </div>
        <p class="download-details"><a href="${release}">${say("All downloads and release notes", "全部下载与更新说明")}</a> · <a href="${release}/download/SHA256SUMS.txt">${say("SHA256 checksums", "校验文件")}</a></p>
      </div>
      <img src="./macos-installer.jpg" width="1600" height="1000" loading="lazy" alt="${say("Actual TrueDraft macOS installer window", "TrueDraft 实际 macOS 安装窗口")}">
    </section>
    <section class="gallery" aria-labelledby="screens">
      <h2 id="screens">${say("See TrueDraft in action", "实际产品界面")}</h2>
      <p>${say("Actual interface screenshots using fictional writing material and drafts.", "实际产品截图，素材与文书均为虚构示例。")}</p>
      <div class="gallery-grid">
        ${cards.map(([file, name, detail]) => `<figure><a href="./${file}"><img src="./${file}" width="1440" height="1000" loading="lazy" alt="${name}"></a><figcaption><h3>${name}</h3><p>${detail}</p></figcaption></figure>`).join("\n")}
      </div>
    </section>
    <section class="local">
      <h2>${say("Practice in your browser", "直接在线练习")}</h2>
      <p>${say("Anyone can read the teaching examples and download their own worksheets without signing in.", "任何人都可以阅读原创教学示例并下载自己的练习笔记，无需登录。")}</p>
      <div class="actions"><a class="button primary" href="./writing.html">${say("Start writing", "开始写作")}</a></div>
    </section>
  </main>
  <footer class="shell footer">
    <a href="${repo}/blob/main/docs/ESSAYS_DESKTOP.md">${say("Installation guide", "安装指南")}</a>
    <a href="${release}">${say("Release notes", "版本更新说明")}</a>
    <a href="${repo}">${say("Open-source code", "开源代码")}</a>
    <a href="https://yangsy57272.github.io/CollegeAtlas/">${say("Related project: CollegeAtlas", "独立相关项目：CollegeAtlas")}</a>
  </footer>
</body>
</html>`;
}
