import { text } from "../content.js";
import { home } from "./home.js";
import { legal } from "./legal.js";
import { apps } from "./apps.js";
import { thesis } from "./thesis.js";

const homeLink = `<a class="word" href="/" aria-label="${text("navigation", "home")}">
  <img class="logo" alt="" src="/brand/meldgrove-logo.svg" width="604" height="107">
</a>`;

function page(name, content) {
  const links = (keys) =>
    keys.map((key) =>
      `<a href="/${key}/"${name === key ? ' aria-current="page"' : ""}>${text("navigation", key)}</a>`
    ).join("");
  const illustrated = name === "thesis" || name === "apps";
  const interactive = illustrated || name === "home";
  const error = name === "404";
  const file = error ? "dist/404.html" : name === "home" ? "dist/index.html" : `dist/${name}/index.html`;
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Meldgrove · ${text(name, "title")}</title>
  <meta name="description" content="${text(name, "description")}">
  <link rel="icon" type="image/svg+xml" href="/brand/meldgrove-mark.svg">
  <link rel="icon" type="image/svg+xml" href="/brand/meldgrove-mark-white.svg" media="(prefers-color-scheme: dark)">
  ${illustrated ? '<link rel="preload" as="image" href="/valley.webp" fetchpriority="high">' : ""}
  <link rel="stylesheet" href="/styles/base.css">
  ${error ? '<meta name="robots" content="noindex">' : ""}
  ${
    interactive
      ? `<link rel="stylesheet" href="/styles/${name}.css">
  <link rel="modulepreload" href="/scripts/${name}.js">`
      : ""
  }
</head>
<body data-page="${name}">
  <header class="masthead">
    ${homeLink}
    <nav aria-label="Main">${links(["thesis", "apps"])}</nav>
  </header>
  <main id="mount" tabindex="-1">${content}</main>
  <footer class="colophon">
    ${homeLink}
    <nav aria-label="Footer">
      ${links(["imprint", "privacy"])}
      <a href="https://github.com/meldgrove" rel="noopener" target="_blank">${text("navigation", "github")} <span aria-hidden="true">↗</span></a>
    </nav>
  </footer>
  ${interactive ? `<script type="module" async src="/scripts/${name}.js"></script>` : ""}
</body>
</html>
`;
  return { file, html };
}

export const pages = [
  page("home", home()),
  page("thesis", thesis()),
  page("apps", apps()),
  page("imprint", legal("imprint")),
  page("privacy", legal("privacy")),
  page("404", `<section class="prose missing"><h1>${text("404", "title")}</h1><a href="/">${text("404", "return")} →</a></section>`),
];
