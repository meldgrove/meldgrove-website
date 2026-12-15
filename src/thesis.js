import spreads from "./thesis.json" with { type: "json" };

const pad = (n) => String(n).padStart(2, "0");
const plain = (heading) => heading.replaceAll("<br>", " ").replace(/<\/?i>/g, "");
const paragraphs = (body, signed = false) =>
  body
    .split("\n")
    .map((p, i, all) => `<p${signed && i === all.length - 1 ? ' class="signed"' : ""}>${p}</p>`)
    .join("");

// Both editions use the same text. In the letter, some headings form
// the opening sentence of a paragraph rather than a standalone line.
function letter({ heading, body }, i) {
  if (i === 0) return `<h1>${heading.replaceAll("<br>", " ")}</h1>${paragraphs(body)}`;
  if ([2, 3, 7].includes(i)) return `<p class="lead">${plain(heading)}</p>${paragraphs(body)}`;
  return paragraphs(plain(heading) + " " + body, i === spreads.length - 1);
}

function spread({ heading, body, position, zoom, phase }, i) {
  return `<div class="foliohead" id="${i + 1}" data-page="${i + 1}" data-position="${position}" data-zoom="${zoom}" data-phase="${phase}">
    <div><div class="chapter">Thesis &nbsp; / &nbsp; ${pad(i + 1)} of ${pad(spreads.length)}</div>
    <h1>${heading.replaceAll("<br>", " <br>")}</h1></div>
    <div class="lettercopy">${paragraphs(body, i === spreads.length - 1)}</div>
  </div>`;
}

export function thesis() {
  const illustrated =
    '<a href="#1" class="line illustrated">Illustrated edition <span aria-hidden="true">→</span></a>';
  return `<section class="site guide">
  <div id="leafview">
    <article class="spread">
      <div class="pagecopy" aria-live="polite" aria-atomic="true">${spreads.map(spread).join("")}</div>
      <div class="view"><canvas id="vista" width="1920" height="800" aria-label="A painted alpine valley from daybreak to nightfall"></canvas></div>
      <div class="gutter"></div><i class="leaf"></i>
    </article>
    <nav class="paging" aria-label="Thesis navigation">
      <a href="#read" class="mode">Read the letter</a>
      <div class="pagecount" role="group" aria-label="Thesis pages">
        ${spreads.map(({ heading }, i) => `<a href="#${i + 1}" class="pagebtn"${i === 0 ? ' aria-current="page"' : ""} aria-label="Page ${i + 1}, ${plain(heading)}"></a>`).join("")}
      </div>
      <div class="turns"><a class="prior" aria-label="Previous page">←</a><a class="advance" href="#2">Turn the page <span aria-hidden="true">→</span></a></div>
    </nav>
  </div>
  <article id="read">
    <div class="readnav"><span>Thesis</span>${illustrated}</div>
    <div class="letter">${spreads.map((s, i) => `<section>${letter(s, i)}</section>`).join("")}</div>
    <div class="letterbottom">${illustrated}<a class="line" href="/apps/">Explore the apps <span aria-hidden="true">→</span></a></div>
  </article>
 </section>`;
}
