import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { home } from "./home.js";
import { apps } from "./apps.js";
import { thesis } from "./thesis.js";

rmSync("dist", { recursive: true, force: true });
cpSync("public", "dist", { recursive: true });
cpSync("src/styles", "dist/styles", { recursive: true });

function page(name, title, description, render) {
  const logo = `<img class="logo" alt="" src="/brand/meldgrove-logo${name === "home" ? "-white" : ""}.svg">`;
  const header = `<header>
    <a class="word" href="/" aria-label="Meldgrove home">${logo}</a>
    <nav aria-label="Main">${["Thesis", "Apps"]
      .map((label) => {
        const key = label.toLowerCase();
        return `<a href="/${key}/"${name === key ? ' aria-current="page"' : ""}>${label}</a>`;
      })
      .join("")}</nav>
  </header>`;
  const error = name === "404";
  const file = error ? "dist/404.html" : name === "home" ? "dist/index.html" : `dist/${name}/index.html`;
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(
    file,
    `<!doctype html>
<html lang="en" class="full">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Meldgrove · ${title}</title>
  <meta name="description" content="${description}">
  <link rel="icon" type="image/svg+xml" href="/brand/meldgrove-mark.svg">
  <link rel="icon" type="image/svg+xml" href="/brand/meldgrove-mark-white.svg" media="(prefers-color-scheme: dark)">
  <link rel="stylesheet" href="/styles/base.css">
  ${
    error
      ? '<meta name="robots" content="noindex">'
      : `<link rel="stylesheet" href="/styles/${name}.css">
  <script type="module" src="/scripts/${name}.js"></script>`
  }
</head>
<body data-page="${name}">
  <main id="mount" tabindex="-1">${render(header, logo)}</main>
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
page(
  "404",
  "Page not found",
  "This page could not be found.",
  (header) =>
    `<section class="site missing">${header}<h1>Page not found</h1><a href="/">Return home →</a></section>`,
);
