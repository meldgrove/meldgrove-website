import { illustrate } from "./art/home.js";
export function home(header, logo) {
  const { dusk, morning, sketch } = illustrate();
  return `<div id="front">
  <section class="site dawn">
   ${header}
   <div class="opening"><h1>What does <br><i>good work</i> <br>look like with AI?</h1></div>
   <span class="hidden-text">At dusk, an engineer draws a bridge in red ink. A mechanical hummingbird brings a note to her desk.</span>
   <div class="dayart art" aria-hidden="true">${dusk}</div>
   <footer>
    <p class="deck">We believe AI will reshape how organizations work. At Meldgrove, we’re exploring new ways for people and AI agents to work together. We build open-source technology to put those ideas into practice.</p>
    <a class="next" href="#ambition">Our mission <span aria-hidden="true">↓</span></a>
   </footer>
  </section>
  <section class="site ambition" id="ambition" aria-labelledby="mission" tabindex="-1">
    <div class="story">
     <h2 id="mission">The best tools <br>for the <i>hardest <br>problems.</i></h2>
     <p>Strengthening democracy. Tackling climate change. Making AI safer. Fighting diseases. Making a lasting contribution.</p>
     <p>The people working on the world’s hardest problems should have the best tools in the world.</p>
     <p>Meldgrove explores and builds open-source technology for the people who have devoted themselves to this work.</p>
     <a class="next" href="/thesis/">Read our thesis <span aria-hidden="true">→</span></a>
    </div>
    <span class="hidden-text">Overnight, three paper birds return with a drawing of the bridge in green ink.</span>
    <div class="atlas" aria-hidden="true">${sketch}</div>
  </section>
  <section class="site lights" aria-labelledby="closehead">
    <div class="nightart art" aria-hidden="true">${morning}</div>
    <div class="lightcopy"><h2 id="closehead">For more <br><i>tech sovereignty.</i></h2>
      <span class="hidden-text">At sunrise, the bridge spans the valley. The mechanical hummingbird hovers above an open hand.</span>
    </div>
    <footer>
     <p class="deck">As AI takes on more of the work, organizations should be free to choose their models, set their own rules and keep control of their data. What they learn should stay theirs.</p>
     <a class="next" href="/apps/">Explore the apps <span aria-hidden="true">→</span></a>
    </footer>
  </section>
  <div class="colophon"><a href="/" aria-label="Meldgrove home" class="word">${logo}</a><a href="/thesis/">Thesis</a><a href="/apps/">Apps</a><a href="https://github.com/meldgrove" target="_blank" rel="noopener">GitHub <span aria-hidden="true">↗</span></a></div>
 </div>`;
}
