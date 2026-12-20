import { illustrate } from "../art/home.js";
import { sections, text } from "../content.js";

export function home() {
  const [opening, mission, close] = sections(
    "home",
    /^h1 body h2 body h2 body$/,
    "three scenes, each with a heading and text. Use # for the first heading and ## for the other two.",
  );
  const { dusk, morning, sketch } = illustrate();
  return `<div id="front">
  <section class="site dawn">
   <div class="opening"><h1>${opening.html}</h1></div>
   <span class="hidden-text">${text("home", "dusk")}</span>
   <div class="dayart art" aria-hidden="true">${dusk}</div>
   <div class="caption">
    <div class="deck">${opening.body}</div>
    <a class="next" href="#ambition">${text("home", "mission")} <span aria-hidden="true">↓</span></a>
   </div>
  </section>
  <section class="site ambition" id="ambition" aria-labelledby="mission" tabindex="-1">
    <div class="story">
     <h2 id="mission">${mission.html}</h2>
     ${mission.body}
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
     <div class="deck">${close.body}</div>
     <a class="next" href="/apps/">${text("home", "apps")} <span aria-hidden="true">→</span></a>
    </div>
  </section>
 </div>`;
}
