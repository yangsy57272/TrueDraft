const shots = [...document.querySelectorAll(".gallery a")];
const viewer = document.createElement("dialog");
viewer.className = "viewer";
viewer.setAttribute("aria-labelledby", "shot-title");
const labels = document.documentElement.lang.startsWith("zh")
  ? ["上一张", "下一张", "关闭"] : ["Previous screenshot", "Next screenshot", "Close"];
viewer.innerHTML = '<div><strong id="shot-title" aria-live="polite"></strong><button>←</button><button>→</button><button>×</button></div><img alt="">';
document.body.append(viewer);
const buttons = viewer.querySelectorAll("button");
buttons.forEach((button, index) => button.setAttribute("aria-label", labels[index]));
let current = 0;
function showShot(index) {
  current = (index + shots.length) % shots.length;
  const shot = shots[current];
  viewer.querySelector("img").src = shot.href;
  viewer.querySelector("strong").textContent = shot.querySelector("img").alt;
}
shots.forEach((shot, index) => {
  shot.onclick = event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    showShot(index);
    viewer.showModal();
  };
});
buttons[0].onclick = () => showShot(current - 1);
buttons[1].onclick = () => showShot(current + 1);
buttons[2].onclick = () => viewer.close();
viewer.onkeydown = event => {
  if (event.key === "ArrowLeft") showShot(current - 1);
  if (event.key === "ArrowRight") showShot(current + 1);
};
