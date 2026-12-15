import { playPanorama, reduced, resetView } from "./valley.js";

const guide = document.querySelector(".guide");
const pages = [...guide.querySelectorAll("template")];
const links = [...guide.querySelectorAll(".pagebtn")];
const spread = guide.querySelector(".spread");
const heading = guide.querySelector(".foliohead");
const leaf = guide.querySelector(".leaf");
const prior = guide.querySelector(".prior");
const advance = guide.querySelector(".advance");
const title = document.title;

let current = 0,
  phase = 0.07,
  stop = () => {};
function turn(back) {
  leaf.getAnimations().forEach((x) => x.cancel());
  leaf.style.transformOrigin = back ? "right center" : "left center";
  leaf.classList.toggle("back", back);
  leaf.animate(
    [
      { transform: "rotateY(0)", opacity: 0 },
      { opacity: 0.83, offset: 0.21 },
      { opacity: 0.62, offset: 0.74 },
      { transform: "rotateY(" + (back ? 180 : -180) + "deg)", opacity: 0 },
    ],
    { duration: 760, easing: "cubic-bezier(.43,.1,.18,1)" },
  );
  heading.animate(
    [
      { opacity: 0, transform: "translateY(4px)" },
      { opacity: 1, transform: "none" },
    ],
    { duration: 590 },
  );
}

function selectedPage() {
  const hash = location.hash.slice(1);
  if (hash === "read") return 0;
  const n = Number(hash);
  return Number.isInteger(n) && n >= 1 && n <= pages.length ? n : 1;
}

function show(initial = false) {
  const previous = current;
  current = selectedPage();
  const reading = current === 0;
  stop();
  guide.classList.toggle("reading", reading);
  guide.querySelector("#leafview").hidden = reading;
  guide.querySelector("#longread").hidden = !reading;
  document.title = current > 1 ? title + " · " + current : title;
  if (!initial && (!previous || reading)) resetView();
  if (reading) return;

  const page = pages[current - 1],
    { position, zoom, phase: finish } = page.dataset;
  heading.dataset.page = current;
  heading.replaceChildren(page.content.cloneNode(true));
  if (previous && previous !== current && !reduced.matches) turn(previous > current);
  spread.style.setProperty("--pos", position + "%");
  spread.style.setProperty("--mag", zoom);
  links.forEach((link, i) => {
    if (i + 1 === current) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  const last = current === pages.length;
  advance.href = last ? "/apps/" : "#" + (current + 1);
  advance.innerHTML =
    (last ? "Explore apps" : current === 1 ? "Turn the page" : "Next page") + ' <span aria-hidden="true">→</span>';
  prior.style.visibility = current === 1 ? "hidden" : "visible";
  prior.href = "#" + Math.max(1, current - 1);
  if (document.activeElement === prior && current === 1) advance.focus({ preventScroll: true });
  stop = playPanorama(guide.querySelector("#vista"), phase, Number(finish), 2300, (t) => (phase = t));
}

function step(delta) {
  const selected = selectedPage(),
    next = selected + delta;
  if (selected && next >= 1 && next <= pages.length) location.hash = String(next);
}
let finger = null;
spread.addEventListener(
  "touchstart",
  (ev) => {
    finger = ev.touches.length === 1 ? ev.touches[0] : null;
  },
  { passive: true },
);
spread.addEventListener("touchcancel", () => (finger = null));
spread.addEventListener("touchend", (ev) => {
  if (!finger) return;
  const x = ev.changedTouches[0].clientX - finger.clientX,
    y = ev.changedTouches[0].clientY - finger.clientY;
  finger = null;
  if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(y) * 1.6) step(x < 0 ? 1 : -1);
});
document.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.altKey || e.shiftKey || e.metaKey) return;
  if (e.key === "ArrowRight") step(1);
  if (e.key === "ArrowLeft") step(-1);
});
guide.querySelectorAll(".illustrated").forEach((el) => (el.hidden = false));
window.addEventListener("hashchange", () => show());
show(true);
