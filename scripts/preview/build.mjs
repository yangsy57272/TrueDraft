import { build } from "esbuild";
import { mkdir, writeFile, cp, access } from "node:fs/promises";
import { overviewPages, renderOverview, walkthroughFile } from "./overview.mjs";

const out = "dist/preview";
await mkdir(out, { recursive: true });
await build({ entryPoints: ["scripts/preview/writing-entry.ts"], bundle: true, minify: true, outfile: `${out}/writing.js`, platform: "browser", format: "esm", legalComments: "none" });
await build({ entryPoints: ["scripts/preview/library.ts"], bundle: true, minify: true, outfile: `${out}/library.js`, format: "esm" });
await cp("scripts/preview/library.css", `${out}/library.css`);
await cp("scripts/preview/writing.css", `${out}/writing.css`);
await writeFile(`${out}/writing.html`, `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="Free original essay exercises and annotated model essays for personal statements and supplements."><meta name="referrer" content="no-referrer"><meta http-equiv="Content-Security-Policy" content="default-src 'none';script-src 'self';style-src 'self';img-src 'self';base-uri 'none';form-action 'none';connect-src 'none'"><link rel="icon" href="./icon.png" type="image/png"><title>TrueDraft — Free application essay writing lab</title><link rel="canonical" href="https://yangsy57272.github.io/TrueDraft/writing.html"><meta property="og:type" content="website"><meta property="og:title" content="TrueDraft — Free application essay writing lab"><meta property="og:description" content="Free guided writing exercises and original annotated model essays for college personal statements and supplemental essays."><meta property="og:url" content="https://yangsy57272.github.io/TrueDraft/writing.html"><meta property="og:image" content="https://yangsy57272.github.io/TrueDraft/social-preview.png"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="TrueDraft — Free application essay writing lab"><meta name="twitter:description" content="Free guided writing exercises and original annotated model essays for college personal statements and supplemental essays."><meta name="twitter:image" content="https://yangsy57272.github.io/TrueDraft/social-preview.png"><link rel="stylesheet" href="./writing.css"><link rel="stylesheet" href="./library.css"></head><body><main id="writing"></main><noscript>Enable JavaScript to use the offline worksheets.</noscript><script type="module" src="./writing.js"></script></body></html>`);
await build({ entryPoints: ["scripts/preview/supplement-entry.tsx"], bundle: true, minify: true, jsx: "automatic", outfile: `${out}/supplements.js`, platform: "browser", format: "esm", legalComments: "none", define: { "process.env.NODE_ENV": '"production"' } });
await cp("src/components/supplements/explorer.css", `${out}/supplements.css`);
await writeFile(`${out}/supplements.html`, `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><meta name="description" content="Free bilingual supplemental essay prompt catalog and writing worksheets."><meta http-equiv="Content-Security-Policy" content="default-src 'none';script-src 'self';style-src 'self';img-src 'self';base-uri 'none';form-action 'none';connect-src 'none'"><link rel="icon" href="./icon.png" type="image/png"><title>TrueDraft — College supplemental essay prompt library</title><link rel="canonical" href="https://yangsy57272.github.io/TrueDraft/supplements.html"><meta property="og:type" content="website"><meta property="og:title" content="TrueDraft — College supplemental essay prompt library"><meta property="og:description" content="Browse school-specific supplemental essay prompts, source links, word limits, and guided writing worksheets."><meta property="og:url" content="https://yangsy57272.github.io/TrueDraft/supplements.html"><meta property="og:image" content="https://yangsy57272.github.io/TrueDraft/social-preview.png"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="TrueDraft — College supplemental essay prompt library"><meta name="twitter:description" content="Browse school-specific supplemental essay prompts, source links, word limits, and guided writing worksheets."><meta name="twitter:image" content="https://yangsy57272.github.io/TrueDraft/social-preview.png"><link rel="stylesheet" href="./supplements.css"></head><body><div id="supplements"></div><noscript>Enable JavaScript to browse prompts and use the worksheets.</noscript><script type="module" src="./supplements.js"></script></body></html>`);
for (const { language, filename } of overviewPages) {
  await writeFile(`${out}/${filename}`, renderOverview(language));
}
await cp("scripts/preview/overview.css", `${out}/overview.css`);
await cp("scripts/preview/viewer.js", `${out}/viewer.js`);
await cp("public/showcase/macos-installer.jpg", `${out}/macos-installer.jpg`);
for (const file of ["writing-workspace.jpg", "writing-workspace.zh-CN.jpg", "school-discovery.jpg", "essay-workspace.jpg", "writing-lab.jpg"]) {
  await cp(`public/showcase/${file}`, `${out}/${file}`);
}
await cp("public/brand/truedraft.png", `${out}/icon.png`);
for (const { language } of overviewPages) {
  for (const kind of ["overview", "full"]) {
    const file = walkthroughFile(kind, language);
    await cp(`public/showcase/${file}`, `${out}/${file}`);
  }
}
// Preserve the historical demo URL and direct visitors to the independently hosted projects.
await writeFile(`${out}/demo.html`, `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><meta http-equiv="Content-Security-Policy" content="default-src 'none';style-src 'self';base-uri 'none';form-action 'none'"><link rel="stylesheet" href="./overview.css"><title>TrueDraft and CollegeAtlas</title></head><body><main class="shell hero"><h1>Choose your workspace / 选择你的工作台</h1><p>TrueDraft is now the independent essay-writing studio. CollegeAtlas is the independent application planner.</p><p>TrueDraft 专注文书写作。CollegeAtlas 提供独立的大学申请规划。</p><div class="actions"><a class="button primary" href="./writing.html">TrueDraft writing lab / 文书实验室</a> <a class="button" href="https://yangsy57272.github.io/CollegeAtlas/demo.html">CollegeAtlas application demo / 申请规划演示</a></div></main></body></html>`);
await writeFile(
  `${out}/icon.svg`,
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#182c2b"/><text x="15" y="48" fill="#fffef9" font-size="48" font-family="Georgia">T</text><circle cx="47" cy="47" r="4" fill="#acd9b8"/></svg>',
);
await writeFile(`${out}/.nojekyll`, "");
await writeFile(
  `${out}/robots.txt`,
  "User-agent: *\nAllow: /\nSitemap: https://yangsy57272.github.io/TrueDraft/sitemap.xml\n",
);
await writeFile(
  `${out}/sitemap.xml`,
  '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://yangsy57272.github.io/TrueDraft/</loc></url><url><loc>https://yangsy57272.github.io/TrueDraft/overview.zh-CN.html</loc></url><url><loc>https://yangsy57272.github.io/TrueDraft/demo.html</loc></url><url><loc>https://yangsy57272.github.io/TrueDraft/writing.html</loc></url><url><loc>https://yangsy57272.github.io/TrueDraft/supplements.html</loc></url></urlset>',
);
for (const name of ["social-preview.png", "demo-tour.webm"]) {
  try {
    await access(`public/showcase/${name}`);
    await cp(`public/showcase/${name}`, `${out}/${name}`);
  } catch {
    /* Media may be captured after the initial preview build. */
  }
}
console.log(
  `Public preview built at ${out}. No server, API keys, account data or analytics.`,
);
