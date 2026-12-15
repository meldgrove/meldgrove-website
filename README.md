# Meldgrove website

The website has three static pages. The [homepage](src/home.js) tells the story of a bridge from first sketch to sunrise. [Thesis](src/thesis.json) is a letter in nine parts. [Apps](src/apps.json) presents six prototypes as books whose covers form a single landscape.

## Local development

Use the Node.js version in `.nvmrc`.

```sh
npm ci
npm run dev
```

Wrangler, Cloudflare’s command-line tool, serves the built site locally. Run `npm run build` after edits, then refresh the page. The build replaces `dist/`. Only that directory is published.

Install Chromium once and run the Playwright browser tests against the local Pages runtime.

```sh
npx playwright install --with-deps chromium
npm test
```

The tests use port 8788 by default. Set `PORT` to choose another port.

## Editing the site

The build writes complete HTML for each page. The letter and app index work without JavaScript. Scripts in `public/scripts/` add page turns, animated illustrations and book navigation. Styles live in `src/styles/`.

Use the original SVGs in [public/brand](public/brand) unchanged. The full Meldgrove logo and standalone mark may appear only in Evergreen (`#145D52`), black or white. Use white on dark backgrounds. Keep the whole logo a single color at full opacity, including in illustrations. App icons have their own colors.

## Cloudflare Pages

To publish with [Pages Git integration](https://developers.cloudflare.com/pages/get-started/git-integration/), connect `meldgrove/meldgrove-website` and use these settings.

| Setting | Value |
| --- | --- |
| Project name | `meldgrove-website` |
| Production branch | `main` |
| Framework preset | None |
| Root directory | Repository root |
| Build command | `npm run build` |
| Build output directory | `dist` |

The [Wrangler configuration](wrangler.jsonc) specifies the same output directory for local development and direct uploads. To deploy to an existing Pages project from an authenticated checkout, run `npm run deploy`. The current branch determines whether this publishes a preview or production deployment. GitHub Actions only builds and tests the site.

See [Cloudflare’s static site guide](https://developers.cloudflare.com/pages/framework-guides/deploy-anything/) and [Wrangler configuration reference](https://developers.cloudflare.com/pages/functions/wrangler-configuration/).
