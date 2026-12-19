import { readFileSync } from "node:fs";
import books from "./apps.json" with { type: "json" };

const slug = (book) => book.name.toLowerCase();
const repo = (book) => "https://github.com/meldgrove/" + slug(book);
function icon(book, kind) {
  const tile = kind === "tile";
  const file = (tile ? "tiles/" : "") + slug(book) + ".svg";
  const svg = readFileSync(new URL("./art/" + file, import.meta.url), "utf8");
  const shapes = svg.slice(svg.indexOf(">") + 1, svg.lastIndexOf("</svg>"));
  return `<svg class="${kind}" aria-hidden="true" viewBox="0 0 32 32">${tile ? shapes : `<g transform="translate(4 4)" fill="currentColor">${shapes}</g>`}</svg>`;
}

function cover(book, i) {
  const { name, topic, ink, paper } = book;
  const subtitle = topic.replace(" & ", " <br>&amp; ");
  return `<span class="cover" style="--jacket:${ink};--base:${paper};--slice:${i * 100 / (books.length - 1)}%" aria-hidden="true">
     <canvas width="400" height="1000"></canvas>
     <span class="top"><b class="title">${name}</b><span class="desc">${subtitle}</span></span>
     <span class="serial">${String(i + 1).padStart(2, "0")}</span>${icon(book, "glyph")}
   </span>`;
}

function volume(book, i) {
  return `<a class="volume" href="#${slug(book)}" aria-label="${book.name}, ${book.topic.replace("&", "&amp;")}">${cover(book, i)}</a>`;
}

function reader(book, i) {
  const previous = books.at(i - 1),
    next = books[(i + 1) % books.length];
  return `<article id="${slug(book)}" class="reader" data-name="${book.name}">
    <div class="artleaf">${cover(book, i)}<canvas aria-hidden="true" width="1248" height="320" class="strip"></canvas></div>
    <div class="record">
      <div class="product">${icon(book, "tile")}${book.name}</div>
      <h1>${book.question}</h1><p>${book.description}</p>
      <a class="source" href="${repo(book)}" target="_blank" rel="noopener">View prototype on GitHub <span aria-hidden="true">↗</span></a>
      <div class="flip">
        <a href="#${slug(previous)}">← ${previous.name}</a>
        <a href="#books">All apps</a>
        <a href="#${slug(next)}">${next.name} →</a>
      </div>
    </div>
  </article>`;
}

function entry(book) {
  return `<a class="listitem" data-book="${slug(book)}" href="${repo(book)}">
   ${icon(book, "tile")}<b>${book.name}</b>
   <span><strong class="indextitle">${book.question}</strong><span class="summary">${book.description}</span></span>
   <span aria-hidden="true">→</span>
 </a>`;
}

export function apps() {
  return `<section class="site apps">
   <div class="volumes">
    <div class="collection">
     <div class="shelfintro">
       <h1>Apps for <i>AI-native</i> <br>organizations</h1>
       <p>At Meldgrove, we’re building open-source prototypes to explore new ways for people and AI agents to work together.</p>
     </div>
     <div class="rack">
       <div id="covers" role="group" aria-label="Choose an app">${books.map(volume).join("")}</div>
       <div class="wideview" hidden><canvas width="2160" height="900" aria-label="All covers joined into one continuous valley"></canvas></div>
     </div>
     <div class="shelffoot">
       <a href="#list">App index</a>
       <button id="join" aria-pressed="false">
         <svg viewBox="0 0 34 22" aria-hidden="true"><path d="M1 11h12M8 6l5 5-5 5M33 11H21m5-5-5 5 5 5"/></svg>
         <span>Bring together</span>
       </button>
     </div>
    </div>
    <div class="registry" id="list">
      <div class="appbar"><h1>App index</h1><a class="line" href="#books">Show books <span aria-hidden="true">→</span></a></div>
      <p class="indexnote">All apps are prototypes. Here’s what we’re exploring at Meldgrove.</p>
      <div class="list">${books.map(entry).join("")}</div>
    </div>
    ${books.map(reader).join("")}
   </div>
 </section>`;
}
