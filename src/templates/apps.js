import { readFileSync } from "node:fs";
import { sections, text } from "../content.js";

const label = (key) => text("apps", key);
const covers = [
  { slug: "hub", ink: "#122e27", paper: "#96bda9" },
  { slug: "crm", ink: "#302716", paper: "#f4e2ab" },
  { slug: "helpdesk", ink: "#261716", paper: "#eb8a70" },
  { slug: "iam", ink: "#fffae8", paper: "#39546a" },
  { slug: "backup", ink: "#fffae8", paper: "#142438" },
];
const books = covers.map((cover) => {
  const [name, topic, question] = sections(
    `apps/${cover.slug}`,
    /^h1 h2 h3 body$/,
    "# name, ## topic, ### question and a description",
  );
  return { ...cover, name: name.text, topic: topic.text, question: question.html, description: question.body };
});
const repo = (book) => "https://github.com/meldgrove/" + book.slug;

function icon(book, kind) {
  const tile = kind === "tile";
  const file = (tile ? "tiles/" : "") + book.slug + ".svg";
  const svg = readFileSync(new URL("../art/" + file, import.meta.url), "utf8");
  const shapes = svg.slice(svg.indexOf(">") + 1, svg.lastIndexOf("</svg>"));
  return `<svg class="${kind}" aria-hidden="true" viewBox="0 0 32 32">${tile ? shapes : `<g transform="translate(4 4)" fill="currentColor">${shapes}</g>`}</svg>`;
}

function cover(book, i) {
  const { name, topic, ink, paper } = book;
  const subtitle = topic.replace(" &amp; ", " <br>&amp; ");
  return `<span class="cover" style="--jacket:${ink};--base:${paper};--slice:${i * 100 / (books.length - 1)}%" aria-hidden="true">
     <canvas width="400" height="1000"></canvas>
     <span class="top"><b class="title">${name}</b><span class="desc">${subtitle}</span></span>
     <span class="serial">${String(i + 1).padStart(2, "0")}</span>${icon(book, "glyph")}
   </span>`;
}

function volume(book, i) {
  return `<a class="volume" href="#${book.slug}" aria-label="${book.name}, ${book.topic}">${cover(book, i)}</a>`;
}

function reader(book, i) {
  const previous = books.at(i - 1),
    next = books[(i + 1) % books.length];
  return `<article id="${book.slug}" class="reader" data-name="${book.name}">
    <div class="artleaf">${cover(book, i)}<canvas aria-hidden="true" width="1248" height="320" class="strip"></canvas></div>
    <div class="record">
      <div class="product">${icon(book, "tile")}${book.name}</div>
      <h1>${book.question}</h1><div class="description">${book.description}</div>
      <a class="source" href="${repo(book)}" target="_blank" rel="noopener">${label("source")} <span aria-hidden="true">↗</span></a>
      <div class="flip">
        <a href="#${previous.slug}">← ${previous.name}</a>
        <a href="#books">${label("all")}</a>
        <a href="#${next.slug}">${next.name} →</a>
      </div>
    </div>
  </article>`;
}

function entry(book) {
  return `<div class="index-entry">
   ${icon(book, "tile")}
   <a class="listitem" data-book="${book.slug}" href="${repo(book)}"><b>${book.name}</b></a>
   <div><strong class="indextitle">${book.question}</strong><div class="summary">${book.description}</div></div>
   <span aria-hidden="true">→</span>
 </div>`;
}

export function apps() {
  const [heading, index] = sections(
    "apps/index",
    /^h1 body h2 body$/,
    "two headings, each followed by text",
  );
  return `<section class="site apps" data-title="${text("navigation", "apps")}">
   <div class="volumes">
    <div class="collection">
     <div class="shelfintro">
       <h1>${heading.html}</h1>
       <div class="intro">${heading.body}</div>
     </div>
     <div class="rack">
       <div id="covers" role="group" aria-label="${label("choose")}">${books.map(volume).join("")}</div>
       <div class="wideview" hidden><canvas width="2160" height="900" aria-label="${label("landscape")}"></canvas></div>
     </div>
     <div class="shelffoot">
       <a href="#list">${index.html}</a>
       <button id="join" aria-pressed="false" data-join="${label("join")}" data-separate="${label("separate")}">
         <svg viewBox="0 0 34 22" aria-hidden="true"><path d="M1 11h12M8 6l5 5-5 5M33 11H21m5-5-5 5 5 5"/></svg>
         <span>${label("join")}</span>
       </button>
     </div>
    </div>
    <div class="registry" id="list">
      <div class="appbar"><h1>${index.html}</h1><a class="line" href="#books">${label("show")} <span aria-hidden="true">→</span></a></div>
      <div class="indexnote">${index.body}</div>
      <div class="list">${books.map(entry).join("")}</div>
    </div>
    ${books.map(reader).join("")}
   </div>
 </section>`;
}
