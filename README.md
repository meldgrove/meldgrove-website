# Meldgrove website

## Editing the website

Edit the files in [content/](content/). Save the file, then refresh the local preview.

- [Homepage](content/home.md) has three scenes. Write the opening, mission and closing under their own headings.
- [Thesis](content/thesis.md) starts a new chapter at each heading. Chapters grow to fit the text above the illustration. The same text appears in the illustrated book and the continuous essay.
- [Apps](content/apps/index.md) has an introduction for the bookshelf and another for the index. Each [app](content/apps/) has one file for both views. Follow [CRM](content/apps/crm.md) for the name (`#`), topic (`##`), question (`###`) and description. Keep the filename stable so links and artwork stay connected. Adding a new app also requires artwork and an entry in the [cover list](src/templates/apps.js).
- [Imprint](content/imprint.md) and [Privacy](content/privacy.md) share the contact details in [site.json](content/site.json). Subheadings from `##` through `######` work on both pages. The JSON file also holds page titles, search descriptions, navigation, button labels and illustration descriptions. Edit the values and keep the keys.

Write as many paragraphs as needed. Separate them with blank lines. All pages support `*emphasis*`, `**bold**`, bullet lists (`- `), numbered lists (`1. `) and `[links](https://example.org)` in the body. Keep links out of headings. HTML is shown as text.

For a one-line heading, use `#` for the first heading and `##` for later ones. For a heading with deliberate line breaks, underline the first heading with `===` and later ones with `---`. The illustrated view follows those breaks. The essay joins the lines.

Keep text short on illustrated pages. Check longer edits on a phone and a desktop so the text still fits the artwork.

## Local development

Use the Node.js version in `.nvmrc`.

```sh
npm ci
npm run dev
```

Wrangler, Cloudflare’s command-line tool, prints the local preview URL and rebuilds on saves in `content/`, `src/` and `public/`. If a content check fails, the terminal shows the file and problem. The last successful preview stays available. Correct the file and save again.

Run `npm run build` to validate the content and generate the site once. Only `dist/` is published.

Install Chromium once and run the Playwright browser tests against the local Workers runtime.

```sh
npx playwright install --with-deps chromium
npm test
```

The tests use port 8788 by default. Set `PORT` to choose another port.

## Design and code

The templates in [src/templates/](src/templates/) write complete HTML for every view. They control the scene order and book covers. CSS selects the requested chapter or app before scripts load. With JavaScript disabled, the full text and app index are the defaults. Scripts in `public/scripts/` add page turns, animated illustrations and book navigation. Styles live in `src/styles/`.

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
