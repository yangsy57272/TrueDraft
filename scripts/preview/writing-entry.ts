import { LAB_MODULES } from "../../src/content/writing-lab";
import { MODEL_ESSAYS } from "../../src/content/model-essays";

const root = document.querySelector<HTMLElement>("#writing")!;
const states = new Map<string, { answers: string[]; checks: boolean[] }>();
let language: "en" | "zh" = navigator.language.toLowerCase().startsWith("zh") ? "zh" : "en";
let track = "all";
let tab = "practice";
let active = "story";
const say = (en: string, zh: string) => language === "zh" ? zh : en;
const h = (text: string) => text.replace(/[&<>"']/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]!);

function render() {
  document.documentElement.lang = language === "zh" ? "zh-CN" : "en";
  const current = LAB_MODULES.find(m => m.id === active) ?? LAB_MODULES[0];
  const content = current[language];
  const state = states.get(current.id) ?? { answers: ["", "", ""], checks: [false, false, false] };
  states.set(current.id, state);
  const candidates = LAB_MODULES.filter(m => track === "all" || m.track === "all" || m.track === track);
  const examples = MODEL_ESSAYS.filter(m => track === "all" || m.track === track);
  root.innerHTML = `<header class="lab-top"><a href="./">TrueDraft</a><div><button id="lang">${say("简体中文", "English")}</button> <a class="button" href="https://github.com/yangsy57272/TrueDraft/releases/latest">${say("Download TrueDraft", "下载 TrueDraft")}</a></div></header>
  <section class="lab-hero"><h1>${say("Writing lab", "写作实验室")}</h1><p>${say("Work through practical personal statement and supplement exercises. Read original model essays and study the writing choices. Free to use in your browser.","逐步完成主文书与补充文书的实操练习，阅读原创示例并理解写作选择。浏览器内免费使用。")}</p><p class="small">${say("Your exercise answers stay in this page until you download them. No account or AI service is needed.","练习答案仅保留在当前页面，直到你下载。无需注册或配置 AI。")}</p></section>
  <nav aria-label="${say("Learning view","学习视图")}" class="controls"><button data-tab="practice" aria-pressed="${tab === 'practice'}">${say("Exercises", "实操练习")}</button><button data-tab="model" aria-pressed="${tab === 'model'}">${say("Model essays", "示例文书")}</button><span class="separator"></span>${[["all","All","全部"],["personal","Personal statement","主文书"],["supplements","Supplements","补充文书"]].map(([key,en,zh])=>`<button data-track="${key}" aria-pressed="${track===key}">${say(en,zh)}</button>`).join("")}</nav>
  ${tab === "practice" ? `<div class="lab-grid"><aside class="panel"><h2>${say("Choose an exercise", "选择练习")}</h2>${candidates.map(m=>`<button data-module="${m.id}" class="module" aria-pressed="${m.id===current.id}">${h(m[language].title)}<small>${m.minutes} ${say("min", "分钟")}</small></button>`).join("")}</aside><section class="panel"><h2>${h(content.title)}</h2><p>${h(content.intro)}</p>${content.prompts.map((p,i)=>`<label class="question">${h(p)}<textarea rows="4" data-answer="${i}" maxlength="1800" placeholder="${say("Your notes…","你的笔记…")}">${h(state.answers[i])}</textarea></label>`).join("")}<h3>${say("Self-check", "自查")}</h3>${content.checks.map((p,i)=>`<label class="check"><input data-check="${i}" type="checkbox" ${state.checks[i]?"checked":""}> ${h(p)}</label>`).join("")}<button class="button primary" id="download">${say("Download worksheet", "下载练习笔记")}</button></section></div>` : `<div class="model-grid">${examples.map(m=>`<article class="panel"><h2>${h(language==="zh"?m.titleZh:m.title)}</h2><p class="small" lang="en">${h(m.prompt)}</p>${m.notes.map(p=>`<p lang="en">${h(p.text)}</p><details><summary>${say("Why this paragraph works", "段落写法讲解")}</summary><p>${h(p[language])}</p></details>`).join("")}<button class="button" data-model-practice="${m.lesson}">${say("Try the related exercise", "开始对应练习")}</button></article>`).join("")}</div>`}
  <footer class="lab-footer"><a href="./supplements.html">${say("School prompt library", "各校文书题库")}</a><a href="https://github.com/yangsy57272/TrueDraft/releases/latest">${say("TrueDraft writing app", "TrueDraft 文书系统")}</a><a href="https://github.com/yangsy57272/CollegeAtlas">${say("CollegeAtlas project", "CollegeAtlas 申请规划")}</a><a href="https://github.com/yangsy57272/TrueDraft">${say("Open source", "开源代码")}</a></footer>`;
  root.querySelector<HTMLElement>("#lang")!.onclick = () => { language = language === "en" ? "zh" : "en"; render(); };
  root.querySelectorAll<HTMLElement>("[data-tab]").forEach(el=>el.onclick=()=>{tab=el.dataset.tab!;render();});
  root.querySelectorAll<HTMLElement>("[data-track]").forEach(el=>el.onclick=()=>{track=el.dataset.track!; if (!LAB_MODULES.some(m=>m.id===active&&(track==="all"||m.track===track||m.track==="all"))) active="story";render();});
  root.querySelectorAll<HTMLElement>("[data-module]").forEach(el=>el.onclick=()=>{active=el.dataset.module!;render();});
  root.querySelectorAll<HTMLElement>("[data-model-practice]").forEach(el=>el.onclick=()=>{active=el.dataset.modelPractice!;tab="practice";render();});
  root.querySelectorAll<HTMLTextAreaElement>("[data-answer]").forEach(el=>el.oninput=()=>{state.answers[Number(el.dataset.answer)]=el.value;});
  root.querySelectorAll<HTMLInputElement>("[data-check]").forEach(el=>el.onchange=()=>{state.checks[Number(el.dataset.check)]=el.checked;});
  const download=root.querySelector<HTMLElement>("#download");
  if(download) download.onclick=()=>{const text=[`# ${content.title}`,...content.prompts.flatMap((p,i)=>[p,state.answers[i]||"—"]),...content.checks.map((p,i)=>`${state.checks[i]?"[x]":"[ ]"} ${p}`)].join("\n\n");const url=URL.createObjectURL(new Blob([text],{type:"text/markdown;charset=utf-8"}));const link=document.createElement("a");link.href=url;link.download=`truedraft-${current.id}.md`;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
}
render();
