import { plate, painted, reduced, playPanorama, renderValley, resetView } from "./valley.js";

const collection = document.querySelector(".collection");
const registry = document.querySelector("#list");
const wide = document.querySelector(".wideview");
const indexTitle = registry.querySelector("h1").textContent;
const allApps = document.querySelector(".flip .all").textContent;
const readers = [...document.querySelectorAll(".reader")];
const books = [...document.querySelectorAll(".volume")];
const entries = [...document.querySelectorAll(".listitem")];
const selectedBook = () => books.findIndex((b) => b.hash === location.hash);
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
  const reader = readers[active];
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
    if (!sheet || reduced.matches) return;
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
        renderValley(source, [0.26, 0.62, 0.56, 0.67, 0.67][i] * n, plate);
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
  collection.getAnimations().forEach((a) => a.cancel());
  registry.getAnimations().forEach((a) => a.cancel());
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

function coverBounds(index) {
  if (!index) return books.map(bounds);
  const { top, left, width, height } = bounds(wide);
  return books.map((_, n) => ({ top, left: left + (n * width) / count, width: width / count, height }));
}

function moveCovers(from, index) {
  const to = coverBounds(index);
  books.forEach((_, i) => fly(i, from[i], to[i], Math.abs((count - 1) / 2 - i) * 45, index));
  (index ? registry : collection).animate([{ opacity: 0 }, { opacity: 1 }], {
    delay: 305,
    duration: 450,
    fill: "backwards",
  });
}

// The fragment selects a complete HTML view. Measure the outgoing cover
// before the browser follows the link and changes :target.
let origin, shelfOrigin;
let fromIndex = false;
document.addEventListener("click", (event) => {
  const link = event.target.closest("a");
  if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  if (reduced.matches || !sheet) return;
  if (link.matches(".shelffoot a")) shelfOrigin = coverBounds(location.hash === "#list");
  else if (link.matches(".volume")) origin = bounds(link);
  else if (active >= 0 && link.hash === "#books") origin = bounds(readers[active].querySelector(".artleaf"));
});

function show(initial = false) {
  stopFlight();
  const old = active;
  const index = location.hash === "#list";
  active = selectedBook();
  if (index) stop = playPanorama(wide.querySelector("canvas"), 0, 1, 3960);
  if (active < 0) fromIndex = index;
  else {
    const back = readers[active].querySelector(".all");
    back.href = fromIndex ? "#list" : "#books";
    back.textContent = fromIndex ? indexTitle : allApps;
  }
  document.title = active < 0 ? title : `${readers[active].dataset.name} · ${document.querySelector(".apps").dataset.title} · Meldgrove`;
  paintReader();
  if (!initial) resetView();
  if (shelfOrigin) moveCovers(shelfOrigin, index);
  shelfOrigin = null;
  if (origin && innerWidth >= 640) {
    if (active >= 0) fly(active, origin, bounds(readers[active].querySelector(".artleaf")));
    else if (old >= 0) fly(old, origin, bounds(books[old]));
  }
  origin = null;
}

books.forEach(hover);
entries.forEach((entry, i) => (entry.href = books[i].hash));
document.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.altKey || e.shiftKey || e.metaKey) return;
  const selected = selectedBook();
  if (e.key === "Escape") location.hash = selected >= 0 && fromIndex ? "list" : "books";
  if (selected < 0) return;
  if (e.key === "ArrowRight") location.hash = books[(selected + 1) % count].hash;
  if (e.key === "ArrowLeft") location.hash = books[(selected + count - 1) % count].hash;
});
window.addEventListener("hashchange", () => show());
show(true);
