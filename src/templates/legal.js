import { address, blocks, text } from "../content.js";

export function legal(name) {
  const prose = blocks(name, /^h1( (h2|p))+$/, "a page title followed by headings or paragraphs");
  const email = text("contact", "email");
  return `<article class="prose">
    ${prose.map(({ tag, html }) => `<${tag}>${html}</${tag}>`).join("\n    ")}
    <address>
  ${address()}<br>
  <a href="mailto:${email}">${email}</a>
</address>
  </article>`;
}
