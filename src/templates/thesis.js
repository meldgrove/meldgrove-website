import { blocks, text } from "../content.js";

// Sample the same progression from morning to evening as chapters are added or removed.
const scenes = [
  { position: 36, zoom: 1, phase: 0.19 },
  { position: 5, zoom: 1.65, phase: 0.06 },
  { position: 22, zoom: 1.55, phase: 0.27 },
  { position: 40, zoom: 1.48, phase: 0.42 },
  { position: 76, zoom: 1.55, phase: 0.78 },
  { position: 97, zoom: 1.55, phase: 1 },
  { position: 46, zoom: 1, phase: 0.21 },
];
const pad = (n) => String(n).padStart(2, "0");
const label = (key) => text("thesis", key);

function essaySection({ heading, body }) {
  const title = heading.tag;
  return `<section><${title}>${heading.html.replaceAll(" <br>", " ")}</${title}><p>${body}</p></section>`;
}

function spread({ heading, body }, i, chapters) {
  const progress = i / Math.max(1, chapters.length - 1);
  const { position, zoom, phase } = scenes[Math.round(progress * (scenes.length - 1))];
  return `<div class="foliohead" id="${i + 1}" data-page="${i + 1}" data-position="${position}" data-zoom="${zoom}" data-phase="${phase}">
    <div><div class="chapter">${text("navigation", "thesis")} &nbsp; / &nbsp; ${pad(i + 1)} of ${pad(chapters.length)}</div>
    <h1>${heading.html}</h1></div>
    <div class="lettercopy"><p>${body}</p></div>
  </div>`;
}

export function thesis() {
  const content = blocks("thesis", /^h1 p( h2 p)*$/, "a title and one paragraph per chapter. Use ## after the first chapter.");
  const chapters = [];
  for (let i = 0; i < content.length; i += 2) {
    chapters.push({ heading: content[i], body: content[i + 1].html });
  }
  const illustrated =
    `<a href="#1" class="line illustrated">${label("illustrated")} <span aria-hidden="true">→</span></a>`;
  return `<section class="site guide">
  <div id="leafview">
    <article class="spread">
      <div class="pagecopy" aria-live="polite" aria-atomic="true">${chapters.map(spread).join("")}</div>
      <div class="view"><canvas id="vista" width="1920" height="800" aria-label="${label("valley")}"></canvas></div>
      <div class="gutter"></div><i class="leaf"></i>
    </article>
    <nav class="paging" aria-label="${text("navigation", "thesis")} navigation">
      <a href="#read" class="mode">${label("fullText")}</a>
      <div class="pagecount" role="group" aria-label="${text("navigation", "thesis")} pages">
        ${chapters.map(({ heading }, i) => `<a href="#${i + 1}" class="pagebtn"${i === 0 ? ' aria-current="page"' : ""} aria-label="Page ${i + 1}, ${heading.text}"></a>`).join("")}
      </div>
      <div class="turns"><a class="prior" aria-label="${label("previous")}">←</a><a class="advance" href="#2" data-start="${label("start")}" data-next="${label("next")}" data-finish="${label("finish")}">${label("start")} <span aria-hidden="true">→</span></a></div>
    </nav>
  </div>
  <article id="read">
    <div class="readnav"><span>${text("navigation", "thesis")}</span>${illustrated}</div>
    <div class="letter">${chapters.map(essaySection).join("")}</div>
    <div class="letterbottom">${illustrated}<a class="line" href="/apps/">${text("home", "apps")} <span aria-hidden="true">→</span></a></div>
  </article>
 </section>`;
}
