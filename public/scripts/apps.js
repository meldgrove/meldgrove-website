import { plate, painted, reduced, playPanorama, renderValley, resetView } from "./valley.js";

const shelf = document.querySelector(".collection"),
  tray = document.querySelector("#covers");
const wide = document.querySelector(".wideview"),
  join = document.querySelector("#join");
const catalog = document.querySelector(".registry"),
  reader = document.querySelector("#reader");
const books = [...document.querySelectorAll(".volume")];
const entries = [...catalog.querySelectorAll(".listitem")];
const repos = entries.map((e) => e.href);
const title = document.title,
  count = books.length;

let active = -1,
  sheet = null,
  stop = () => {};
function printSlice(canvas, i, img = sheet) {
  if (!img) return;
  canvas
    .getContext("2d")
    .drawImage(img, (i * img.width) / count, 0, img.width / count, img.height, 0, 0, canvas.width, canvas.height);
}

function paintReader() {
  if (active < 0 || !sheet) return;
  printSlice(reader.querySelector(".cover canvas"), active);
  const strip = reader.querySelector(".strip");
  const x = Math.max(0, Math.min(1, (active - 0.62) / 3.98)) * sheet.width * 0.61;
  strip
    .getContext("2d")
    .drawImage(
      sheet,
      x,
      0.41 * sheet.height,
      0.39 * sheet.width,
      0.24 * sheet.height,
      0,
      0,
      strip.width,
      strip.height,
    );
}

// Paint the landscape once and slice it along the book spines.
painted.then((ready) => {
  if (!ready) return;
  sheet = document.createElement("canvas");
  sheet.width = 2880;
  sheet.height = 1200;
  renderValley(sheet, 0, plate);
  books.forEach((book, i) => printSlice(book.querySelector("canvas"), i));
  paintReader();
});

function hover(book, i) {
  const dest = book.querySelector("canvas");
  let frame;
  const cancel = () => {
    cancelAnimationFrame(frame);
    printSlice(dest, i);
  };
  const start = () => {
    if (!sheet || reduced.matches || !wide.hidden) return;
    cancel();
    const source = document.createElement("canvas");
    source.width = 1536;
    source.height = 640;
    let last = -90;
    const t0 = performance.now();
    const draw = (t) => {
      if (!dest.offsetWidth || reduced.matches || t >= t0 + 2120) {
        cancel();
        return;
      }
      if (t - last > 38) {
        const n = Math.sin(((t - t0) / 2120) * Math.PI) ** 2;
        renderValley(source, [0.26, 0.62, 0.65, 0.56, 0.67, 0.67][i] * n, plate);
        printSlice(dest, i, source);
        if (entries[i].dataset.book === "iam") {
          const d = dest.getContext("2d");
          d.save();
          d.globalAlpha = n;
          const glow = d.createRadialGradient(174, 517, 0, 174, 517, 114);
          glow.addColorStop(0, "#fffaae");
          glow.addColorStop(1, "#ffb34100");
          d.fillStyle = glow;
          d.fillRect(50, 385, 250, 230);
          d.restore();
        }
        last = t;
      }
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
  };
  book.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "mouse") start();
  });
  book.addEventListener("focus", () => {
    if (book.matches(":focus-visible")) start();
  });
  book.addEventListener("pointerleave", cancel);
  book.addEventListener("blur", cancel);
}

function stopFlight() {
  stop();
  document.querySelectorAll(".flight").forEach((el) => el.remove());
  tray.getAnimations().forEach((a) => a.cancel());
  wide.getAnimations().forEach((a) => a.cancel());
}
const bounds = (el) => el.getBoundingClientRect();
function fly(i, from, to, delay = 0, join = false) {
  if (reduced.matches || !sheet || !from.width || !to.width) return;
  const card = document.createElement("div"),
    frame = bounds(document.querySelector(".apps"));
  card.className = "flight";
  card.setAttribute("aria-hidden", true);
  card.append(books[i].querySelector(".cover").cloneNode(true));
  Object.assign(card.style, {
    left: to.left - frame.left + "px",
    top: to.top - frame.top + "px",
    width: to.width + "px",
    height: to.height + "px",
  });
  document.querySelector(".apps").append(card);
  printSlice(card.querySelector("canvas"), i);
  const motion = card.animate(
    [
      {
        transform: `translate(${from.left - to.left}px,${from.top - to.top}px) scale(${from.width / to.width},${from.height / to.height})`,
      },
      { transform: "none", opacity: 1, offset: 0.72 },
      { transform: "none", opacity: 0 },
    ],
    { duration: 690, delay, fill: "both", easing: "cubic-bezier(.3,.7,.21,1)" },
  );
  if (join)
    card
      .querySelectorAll(".top,.serial,.glyph")
      .forEach((el) => el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, delay, fill: "both" }));
  motion.onfinish = () => card.remove();
}

function unite(next, animate) {
  stopFlight();
  const slices = () => {
    const { top, left, width, height } = bounds(wide);
    return books.map((_, n) => ({ top, left: left + (n * width) / count, width: width / count, height }));
  };
  const from = animate ? (next ? books.map(bounds) : slices()) : [];
  tray.hidden = next;
  wide.hidden = !next;
  join.setAttribute("aria-pressed", String(next));
  join.querySelector("span").textContent = next ? "Separate books" : "Bring together";
  if (next) stop = playPanorama(wide.querySelector("canvas"), 0, 1, 3960);
  if (animate && !reduced.matches) {
    const to = next ? slices() : books.map(bounds);
    books.forEach((_, i) => fly(i, from[i], to[i], Math.abs((count - 1) / 2 - i) * 45, next));
    (next ? wide : tray).animate([{ opacity: 0 }, { opacity: 1 }], {
      delay: 305,
      duration: 450,
      fill: "backwards",
    });
  }
}

function showBook(i) {
  const entry = entries[i],
    name = entry.querySelector("b").textContent;
  document.title = name + " · Apps · Meldgrove";
  const art = reader.querySelector(".artleaf");
  art.querySelector(".cover")?.remove();
  art.prepend(books[i].querySelector(".cover").cloneNode(true));
  reader.querySelector(".product").replaceChildren(entry.querySelector(".tile").cloneNode(true), name);
  reader.querySelector("h1").textContent = entry.querySelector(".indextitle").textContent;
  reader.querySelector("p").textContent = entry.querySelector(".summary").textContent;
  reader.querySelector(".source").href = repos[i];
  for (const d of [-1, 1]) {
    const j = (i + d + count) % count;
    const link = reader.querySelector(d < 0 ? ".flip a:first-child" : ".flip a:last-child");
    const label = entries[j].querySelector("b").textContent;
    link.href = books[j].hash;
    link.textContent = d < 0 ? "← " + label : label + " →";
  }
  paintReader();
}

function show(initial = false) {
  const hash = location.hash,
    list = hash === "#list",
    i = books.findIndex((b) => b.hash === hash);
  const old = active;
  const from = !initial && i >= 0 && !shelf.hidden && wide.hidden ? bounds(books[i]) : null;
  const back = old >= 0 && i < 0 && !list ? bounds(reader.querySelector(".artleaf")) : null;
  active = i;
  unite(false, false);
  shelf.hidden = i >= 0 || list;
  catalog.hidden = !list;
  reader.hidden = i < 0;
  document.title = title;
  if (i >= 0) showBook(i);
  if (!initial) resetView();
  if (innerWidth >= 640) {
    if (from) fly(i, from, bounds(reader.querySelector(".artleaf")));
    if (back) fly(old, back, bounds(books[old]));
  }
}

books.forEach(hover);
entries.forEach((entry, i) => (entry.href = books[i].hash));
catalog.querySelector(".line").hidden = false;
join.addEventListener("click", () => unite(wide.hidden, true));
document.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.altKey || e.shiftKey || e.metaKey) return;
  if (e.key === "Escape") location.hash = "books";
  if (active < 0) return;
  if (e.key === "ArrowRight") location.hash = books[(active + 1) % count].hash;
  if (e.key === "ArrowLeft") location.hash = books[(active + count - 1) % count].hash;
});
window.addEventListener("hashchange", () => show());
show(true);
