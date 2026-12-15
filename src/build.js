import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { home } from "./home.js";
import { imprint, privacy } from "./legal.js";
import { apps } from "./apps.js";
import { thesis } from "./thesis.js";

rmSync("dist", { recursive: true, force: true });
cpSync("public", "dist", { recursive: true });
cpSync("src/styles", "dist/styles", { recursive: true });

const homeLink = `<a class="word" href="/" aria-label="Meldgrove home">
  <img class="logo" alt="" src="/brand/meldgrove-logo.svg" width="604" height="107">
</a>`;

function page(name, title, description, render) {
  const links = (labels) =>
    labels
      .map((label) => {
        const key = label.toLowerCase();
        return `<a href="/${key}/"${name === key ? ' aria-current="page"' : ""}>${label}</a>`;
      })
      .join("");
  const illustrated = name === "thesis" || name === "apps";
  const interactive = illustrated || name === "home";
  const error = name === "404";
  const file = error ? "dist/404.html" : name === "home" ? "dist/index.html" : `dist/${name}/index.html`;
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(
    file,
    `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Meldgrove · ${title}</title>
  <meta name="description" content="${description}">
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
    <nav aria-label="Main">${links(["Thesis", "Apps"])}</nav>
  </header>
  <main id="mount" tabindex="-1">${render()}</main>
  <footer class="colophon">
    ${homeLink}
    <nav aria-label="Footer">
      ${links(["Imprint", "Privacy"])}
      <a href="https://github.com/meldgrove" rel="noopener" target="_blank">GitHub <span aria-hidden="true">↗</span></a>
    </nav>
  </footer>
  ${interactive ? `<script type="module" async src="/scripts/${name}.js"></script>` : ""}
</body>
</html>
`,
  );
}
page(
  "home",
  "Good work with AI",
  "Meldgrove explores new ways for people and AI agents to work together. We build open-source technology to put those ideas into practice.",
  home,
);
page(
  "thesis",
  "To the next team · Thesis",
  "A letter from Meldgrove about what a small team might accomplish in a world of advanced AI, and what we owe the team that comes next.",
  thesis,
);
page(
  "apps",
  "Apps for AI-native organizations",
  "At Meldgrove, we’re building six open-source prototypes to explore new ways for people and AI agents to work together.",
  apps,
);
page("imprint", "Imprint", "Provider and contact details for the Meldgrove website.", imprint);
page(
  "privacy",
  "Privacy",
  "How the Meldgrove website handles personal data and how to exercise your rights.",
  privacy,
);
page(
  "404",
  "Page not found",
  "This page could not be found.",
  () => `<section class="prose missing"><h1>Page not found</h1><a href="/">Return home →</a></section>`,
);
