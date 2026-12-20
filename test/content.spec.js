import { test, expect } from "@playwright/test";
import { spawnSync } from "node:child_process";
import { cpSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

function fixture(testInfo) {
  const cwd = testInfo.outputPath("website");
  for (const dir of ["src", "content", "public"]) cpSync(dir, join(cwd, dir), { recursive: true });
  const build = (command) =>
    spawnSync(process.execPath, ["src/build.js"], {
      cwd,
      env: { ...process.env, WRANGLER_COMMAND: command },
      encoding: "utf8",
    });
  return { cwd, build };
}

test("one Markdown edit updates both views and a bad save keeps the last good build", ({}, testInfo) => {
  const { cwd, build } = fixture(testInfo);
  const crm = join(cwd, "content/apps/crm.md");
  const apps = () => readFileSync(join(cwd, "dist/apps/index.html"), "utf8");
  writeFileSync(crm, '# Contacts\n\n## Friends & partners\n\n### Who said "yes"?\n\nAsk *once* & listen.');
  writeFileSync(join(cwd, "content/thesis.md"), 'A "new"\n*chapter*\n========\n\nOne <idea>.');
  writeFileSync(
    join(cwd, "content/home.md"),
    "# Opening\n\nFirst.\n\nSecond.\n\n## Mission\n\nMiddle.\n\n## Closing\n\nThird.\n\nFourth.",
  );
  const result = build();
  expect(result.status, result.stderr).toBe(0);
  const home = readFileSync(join(cwd, "dist/index.html"), "utf8");
  expect(home).toMatch(/<p>First\.<\/p>\s*<p>Second\.<\/p>/);
  expect(home).toMatch(/<p>Third\.<\/p>\s*<p>Fourth\.<\/p>/);
  const html = apps();
  expect(html).toContain('href="#crm" aria-label="Contacts, Friends &amp; partners"');
  expect(html).toContain('href="https://github.com/meldgrove/crm"');
  expect(html.match(/Ask <em>once<\/em> &amp; listen\./g)).toHaveLength(2);
  const thesis = readFileSync(join(cwd, "dist/thesis/index.html"), "utf8");
  expect(thesis).toContain('aria-label="Page 1, A &quot;new&quot; chapter"');
  expect(thesis).toContain(" <br><em>chapter</em>");
  expect(thesis).toContain(" <em>chapter</em></h1>");
  expect(thesis.match(/One &lt;idea&gt;\./g)).toHaveLength(2);

  writeFileSync(crm, "# Contacts\n");
  const invalid = build();
  expect(invalid.status).toBe(1);
  expect(invalid.stderr).toContain("content/apps/crm.md: expected # name, ## topic, ### question");
  expect(apps()).toBe(html);
  const preview = build("dev");
  expect(preview.status).toBe(0);
  expect(preview.stderr).toContain("Showing the last successful build");
  expect(apps()).toBe(html);
});

test("long chapters, app introductions and descriptions keep their paragraphs, lists and links", async ({ page }, testInfo) => {
  const { cwd, build } = fixture(testInfo);
  const write = (file, markdown) => writeFileSync(join(cwd, "content", file + ".md"), markdown);
  write("thesis", `# One chapter\n\n${"Some more text. ".repeat(24)}\n\nSecond paragraph.\n\n- One\n- Two`);
  write("apps/index", "# Apps\n\nIntro.\n\nMore.\n\n## Index\n\nNote.\n\nMore.");
  write("apps/crm", "# CRM\n\n## Contacts\n\n### How?\n\nFirst.\n\n[Read more](/thesis/)\n\n1. Ask\n2. Listen");
  write("privacy", "# Privacy\n\n## Contact\n\n### Email\n\nA paragraph.\n\nAnother one.");
  const result = build();
  expect(result.status, result.stderr).toBe(0);
  for (const name of ["apps", "thesis", "privacy"]) {
    await page.route(`**/${name}/`, (route) => route.fulfill({ path: join(cwd, "dist", name, "index.html") }));
  }

  await page.goto("/apps/");
  await expect(page.locator(".collection .intro p")).toHaveCount(2);
  await page.locator(".collection .shelffoot a").click();
  await expect(page.locator("#list .intro p")).toHaveCount(2);
  await expect(page.locator(".summary ol li")).toHaveText(["Ask", "Listen"]);
  await page.locator(".listitem[data-book='crm']").click();
  await page.locator("#crm .description a").click();
  await expect(page).toHaveURL(/\/thesis\/$/);
  for (const view of [".lettercopy", "#read section"]) {
    await expect(page.locator(view + " p")).toHaveCount(2);
    await expect(page.locator(view + " li")).toHaveText(["One", "Two"]);
  }
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    const text = await page.locator(".lettercopy p").first().boundingBox();
    const list = await page.locator(".lettercopy ul").boundingBox();
    const picture = await page.locator(".view").boundingBox();
    expect(list.y + list.height).toBeLessThan(picture.y);
    const bookmarkBottom = await page.locator(".spread").evaluate((el) => {
      const style = getComputedStyle(el, "::after");
      return el.getBoundingClientRect().top + parseFloat(style.top) + parseFloat(style.height);
    });
    expect(text.y).toBeGreaterThan(bookmarkBottom);
  }

  await page.goto("/apps/#crm");
  await expect(page.locator("#crm .description p")).toHaveCount(2);
  await expect(page.locator("#crm .description ol li")).toHaveText(["Ask", "Listen"]);
  await page.goto("/privacy/");
  await expect(page.locator(".prose h3")).toHaveText("Email");
});
