# Meldgrove website

The website has three illustrated pages and a shared header and footer. The [homepage](src/home.js) tells the story of a bridge from first sketch to sunrise. [Thesis](src/thesis.json) is available as an illustrated book or a continuous essay. [Apps](src/apps.json) presents the prototypes as books whose covers form a single landscape.

## Local development

Use the Node.js version in `.nvmrc`.

```sh
npm ci
npm run dev
```

Wrangler, Cloudflare’s command-line tool, serves the built site locally. Run `npm run build` after edits, then refresh the page. The build replaces `dist/`. Only that directory is published.

Install Chromium once and run the Playwright browser tests against the local Workers runtime.

```sh
npx playwright install --with-deps chromium
npm test
```

The tests use port 8788 by default. Set `PORT` to choose another port.

## Editing the site

The build writes complete HTML for every view. CSS selects the requested chapter or app before scripts load. With JavaScript disabled, the full text and app index are the defaults. [Imprint and privacy](src/legal.js) share the same contact details. Scripts in `public/scripts/` add page turns, animated illustrations and book navigation. Styles live in `src/styles/`.

Use the original SVGs in [public/brand](public/brand) unchanged. The full Meldgrove logo and standalone mark may appear only in Evergreen (`#145D52`), black or white. Use white on dark backgrounds. Keep the whole logo a single color at full opacity, including in illustrations. App icons have their own colors.

## Cloudflare Workers

Connect `meldgrove/meldgrove-website` to [Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/) and use these settings.

| Setting | Value |
| --- | --- |
| Project name | `meldgrove-website` |
| Production branch | `main` |
| Path | `/` |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |
| Preview command | `npx wrangler preview` |

The [Wrangler configuration](wrangler.jsonc) serves `dist/` as [static assets](https://developers.cloudflare.com/workers/static-assets/) and uses `404.html` for missing pages. Enable preview builds for branches other than `main`.

After building, run `npx wrangler deploy --dry-run` to check the deployment locally. GitHub Actions runs the same check. For a manual production deployment from an authenticated checkout, run `npm run deploy`.
