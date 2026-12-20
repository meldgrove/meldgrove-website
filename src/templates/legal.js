import { address, sections, text } from "../content.js";

export function legal(name) {
  const prose = sections(name, /^h1( body)?( h[2-6]( body)?)*$/, "one page title followed by text or subheadings");
  const email = text("contact", "email");
  return `<article class="prose">
    ${prose.map(({ tag, html, body }) => `<${tag}>${html}</${tag}>${body}`).join("\n    ")}
    <address>
  ${address()}<br>
  <a href="mailto:${email}">${email}</a>
</address>
  </article>`;
}
