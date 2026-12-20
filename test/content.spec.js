import { test, expect } from "@playwright/test";
import { spawnSync } from "node:child_process";
import { cpSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

test("one Markdown edit updates both views and a bad save keeps the last good build", ({}, testInfo) => {
  const cwd = testInfo.outputPath("website");
  for (const dir of ["src", "content", "public"]) cpSync(dir, join(cwd, dir), { recursive: true });
  const build = (command) =>
    spawnSync(process.execPath, ["src/build.js"], {
      cwd,
      env: { ...process.env, WRANGLER_COMMAND: command },
      encoding: "utf8",
    });
  const crm = join(cwd, "content/apps/crm.md");
  const apps = () => readFileSync(join(cwd, "dist/apps/index.html"), "utf8");
  writeFileSync(crm, '# Contacts\n\n## Friends & partners\n\n### Who said "yes"?\n\nAsk *once* & listen.');
  writeFileSync(join(cwd, "content/thesis.md"), 'A "new"\n*chapter*\n========\n\nOne <idea>.');
  const result = build();
  expect(result.status, result.stderr).toBe(0);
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
