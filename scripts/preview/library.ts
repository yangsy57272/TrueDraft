import { MODEL_ESSAYS } from "../../src/content/model-essays";

type Essay = typeof MODEL_ESSAYS[number];

export function library(host: HTMLElement, essays: readonly Essay[], zh: boolean, practice?: (lesson: string) => void) {
  const say = (en: string, cn: string) => zh ? cn : en;
  const title = (essay: Essay) => zh ? essay.titleZh : essay.title;
  host.innerHTML = `
    <div class="orbit" role="group" aria-label="${say("Model essays", "示例文书")}">
      <div class="shelf"></div>
      <div class="hub">
        <small>${say("Model essays", "示例文书")}</small>
        <strong aria-live="polite"></strong>
        <button class="read"></button>
      </div>
    </div>
    <div class="turn">
      <button aria-label="${say("Previous essay","上一篇")}">←</button>
      ${say("Scroll to browse · Click to read","滚动浏览 · 点击阅读")}
      <button aria-label="${say("Next essay","下一篇")}">→</button>
    </div>
    <dialog class="reader" aria-labelledby="essay-title">
      <form method="dialog"><button aria-label="${say("Close","关闭")}">×</button></form>
      <article></article>
    </dialog>`;
  const orbit = host.querySelector<HTMLElement>(".orbit")!;
  const shelf = host.querySelector<HTMLElement>(".shelf")!;
  const dialog = host.querySelector("dialog")!;
  const read = host.querySelector<HTMLButtonElement>(".read")!;
  const article = dialog.querySelector("article")!;
  const covers = essays.map((essay, i) => {
    const cover = document.createElement("button");
    cover.className = "book";
    const number = document.createElement("span");
    number.textContent = String(MODEL_ESSAYS.indexOf(essay) + 1).padStart(2, "0");
    cover.append(number);
    cover.title = title(essay);
    cover.setAttribute("aria-label", title(essay));
    cover.style.setProperty("--angle", 360 * i / essays.length + "deg");
    cover.onclick = () => {
      rotate(i - selected());
      openEssay();
    };
    shelf.append(cover);
    return cover;
  });
  let position = 0;
  const selected = () => (position % essays.length + essays.length) % essays.length;
  function rotate(delta: number) {
    position += delta;
    const index = selected();
    shelf.style.setProperty("--turn", -360 * position / essays.length + "deg");
    covers.forEach((cover, i) => cover.setAttribute("aria-current", String(i === index)));
    host.querySelector("strong")!.textContent = title(essays[index]);
    read.textContent = say("Read ", "阅读 ") + covers[index].textContent + " ↗";
  }
  function openEssay() {
    const essay = essays[selected()];
    article.replaceChildren();
    function add(parent: HTMLElement, tag: string, text: string) {
      const element = document.createElement(tag);
      element.textContent = text;
      parent.append(element);
      return element;
    }
    add(article, "small", say("Fictional model essay", "虚构教学示例"));
    add(article, "h2", title(essay)).id = "essay-title";
    add(article, "blockquote", essay.prompt).lang = "en";
    for (const note of essay.notes) {
      add(article, "p", note.text).lang = "en";
      const details = add(article, "details", "");
      add(details, "summary", say("Why this paragraph works", "段落写法讲解"));
      add(details, "p", zh ? note.zh : note.en);
    }
    const exercise = add(article, "button", say("Try the related exercise →", "开始对应练习 →"));
    exercise.onclick = () => {
      dialog.close();
      if (practice) practice(essay.lesson);
      else location.assign(new URL("./writing.html?lang=" + (zh ? "zh" : "en") + "&lesson=" + essay.lesson, document.baseURI));
    };
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  read.onclick = openEssay;
  const arrows = host.querySelectorAll<HTMLButtonElement>(".turn button");
  arrows[0].onclick = () => rotate(-1);
  arrows[1].onclick = () => rotate(1);
  host.onkeydown = event => {
    if (dialog.open || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    rotate(event.key === "ArrowRight" ? 1 : -1);
    read.focus({preventScroll:true});
  };
  let last = -Infinity;
  let travel = 0;
  orbit.addEventListener("wheel", event => {
    if (event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    const now = performance.now();
    if (now - last < 200) return;
    if (now - last > 500) travel = 0;
    const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
    travel += delta * (event.deltaMode ? 40 : 1);
    if (Math.abs(travel) >= 24) {
      rotate(Math.sign(travel));
      last = now;
      travel = 0;
    }
  }, {passive:false});
  let start = 0;
  orbit.ontouchstart = event => { start = event.touches[0].clientX; };
  orbit.ontouchend = event => {
    const distance = start - event.changedTouches[0].clientX;
    if (Math.abs(distance) > 42) rotate(Math.sign(distance));
  };
  rotate(0);
}

const home = document.querySelector<HTMLElement>("#essay-bank");
if (home) library(home, MODEL_ESSAYS, document.documentElement.lang.startsWith("zh"));
