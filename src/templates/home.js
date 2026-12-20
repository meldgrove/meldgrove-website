import { illustrate } from "../art/home.js";
import { blocks, text } from "../content.js";

export function home() {
  const [opening, intro, mission, ...rest] = blocks(
    "home",
    /^h1 p h2 p( p)* h2 p$/,
    "three scenes with a heading and a paragraph each. Only the middle scene can have extra paragraphs.",
  );
  const [close, caption] = rest.slice(-2);
  const { dusk, morning, sketch } = illustrate();
  return `<div id="front">
  <section class="site dawn">
   <div class="opening"><h1>${opening.html}</h1></div>
   <span class="hidden-text">${text("home", "dusk")}</span>
   <div class="dayart art" aria-hidden="true">${dusk}</div>
   <div class="caption">
    <p class="deck">${intro.html}</p>
    <a class="next" href="#ambition">${text("home", "mission")} <span aria-hidden="true">↓</span></a>
   </div>
  </section>
  <section class="site ambition" id="ambition" aria-labelledby="mission" tabindex="-1">
    <div class="story">
     <h2 id="mission">${mission.html}</h2>
     ${rest.slice(0, -2).map((p) => `<p>${p.html}</p>`).join("\n     ")}
     <a class="next" href="/thesis/">${text("home", "thesis")} <span aria-hidden="true">→</span></a>
    </div>
    <span class="hidden-text">${text("home", "sketch")}</span>
    <div class="atlas" aria-hidden="true">${sketch}</div>
  </section>
  <section class="site lights" aria-labelledby="closehead">
    <div class="nightart art" aria-hidden="true">${morning}</div>
    <div class="lightcopy"><h2 id="closehead">${close.html}</h2>
      <span class="hidden-text">${text("home", "sunrise")}</span>
    </div>
    <div class="caption">
     <p class="deck">${caption.html}</p>
     <a class="next" href="/apps/">${text("home", "apps")} <span aria-hidden="true">→</span></a>
    </div>
  </section>
 </div>`;
}
