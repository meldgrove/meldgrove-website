import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import MarkdownIt from "markdown-it";
import site from "../content/site.json" with { type: "json" };

const md = new MarkdownIt();
const chapters = md.parse(readFileSync("content/thesis.md", "utf8"), {}).filter((t) => t.type === "heading_open");
const slugs = ["hub", "crm", "helpdesk", "iam", "backup"];

async function painted(canvas) {
  await expect
    .poll(() => canvas.evaluate((node) => node.getContext("2d").getImageData(10, 10, 1, 1).data[3]))
    .toBe(255);
}
test("Workers serves each route and a real 404", async ({ request }) => {
  for (const path of ["/", "/thesis/", "/apps/", "/imprint/", "/privacy/"]) {
    const response = await request.get(path);
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("text/html");
    expect(response.headers()["x-content-type-options"]).toBe("nosniff");
  }
  const missing = await request.get("/unknown-page");
  expect(missing.status()).toBe(404);
  expect(await missing.text()).toContain(md.utils.escapeHtml(site["404"].title));
});

test("the full thesis and all app repositories work without JavaScript", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false });
  await page.goto("/");
  await expect(page.locator(".dayart svg")).toBeVisible();
  await page.locator(".story .next").click();
  await expect(page.locator("#read")).toBeVisible();
  await expect(page.locator("#read section")).toHaveCount(chapters.length);
  await page.locator(".letterbottom a[href='/apps/']").click();
  await expect(page.locator(".registry")).toBeVisible();
  await expect(page.locator(".wideview")).toBeHidden();
  await expect(page.locator(".summary").first()).toBeVisible();
  for (const [i, slug] of slugs.entries()) {
    await expect(page.locator(".listitem").nth(i)).toHaveAttribute(
      "href",
      "https://github.com/meldgrove/" + slug,
    );
  }
  await page.close();
});

for (const width of [390, 1100]) {
  test(`Home, Thesis and Apps at ${width}px`, async ({ page }) => {
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    await page.setViewportSize({ width, height: 810 });
    await page.goto("/");
    await expect(page.locator(".word img")).toHaveCount(2);
    for (const logo of await page.locator(".word img").all())
      await expect(logo).toHaveAttribute("src", "/brand/meldgrove-logo.svg");
    await expect(page.locator("button")).toHaveCount(0);
    await page.locator(".dawn .next").click();
    await expect(page.locator("#ambition")).toBeInViewport();
    await page.locator(".story .next").click();
    await expect(page.locator("header img")).toHaveAttribute("src", "/brand/meldgrove-logo.svg");
    await painted(page.locator("#vista"));
    const spread = page.locator(".foliohead:visible");
    if (chapters.length >= 3) {
      await page.locator(".advance").click();
      await expect(spread).toHaveId("2");
      await page.keyboard.press("ArrowRight");
      await expect(spread).toHaveId("3");
      await page.goBack();
      await expect(spread).toHaveId("2");
    }
    await page.locator(".paging .mode").click();
    await page.reload();
    await expect(page.locator("#read h1")).toHaveText(await page.locator(".foliohead h1").first().textContent());
    await expect(page.locator("#read h2")).toHaveCount(chapters.length - 1);
    await expect(page.locator(".readnav")).toHaveText(site.navigation.thesis);
    await page.locator(".letterbottom .illustrated").click();
    await expect(spread).toHaveId("1");
    const plain = (s) => s.replace(/\s+/g, " ").trim();
    for (let i = 0; i < chapters.length; i++) {
      await page.locator(".pagebtn").nth(i).click();
      await expect(page.locator(".pagebtn").nth(i)).toHaveAttribute("aria-current", "page");
      expect(plain(await spread.innerText())).toBe(
        plain(
          await page
            .locator("#read section")
            .nth(i)
            .evaluate((el) => Array.from(el.children, (c) => c.textContent).join(" ")),
        ),
      );
    }
    await expect(page.locator(".advance")).toContainText(site.thesis.finish);
    await page.locator(".advance").click();
    await expect(page.locator(".volume")).toHaveCount(slugs.length);
    await expect(page.locator("header img")).toHaveAttribute("src", "/brand/meldgrove-logo.svg");
    await painted(page.locator(".volume canvas").first());
    await expect(page.locator(".collection .shelffoot").getByRole("button")).toHaveCount(0);
    await page.getByRole("link", { name: site.apps.open }).click();
    await expect(page).toHaveURL(/#list$/);
    await expect(page.locator(".wideview")).toBeVisible();
    await expect(page.locator(".flight")).toHaveCount(0);
    await painted(page.locator(".wideview canvas"));
    await expect(page.locator(".listitem:visible")).toHaveCount(slugs.length);
    await expect(page.locator(".summary").first()).toBeHidden();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    const names = await page.locator(".listitem b").allTextContents();
    await page.locator(".listitem").first().click();
    for (const [i, slug] of slugs.entries()) {
      if (i === 2) await page.reload();
      await expect(page.locator(".product:visible")).toHaveText(names[i]);
      await expect(page.locator(".source:visible")).toHaveAttribute(
        "href",
        "https://github.com/meldgrove/" + slug,
      );
      await expect(page.locator(".record:visible .description")).toHaveText(
        await page.locator(".summary").nth(i).textContent(),
      );
      await page.keyboard.press("ArrowRight");
    }
    await expect(page.locator(".product:visible")).toHaveText(names[0]);
    await page.keyboard.press("Escape");
    await expect(page.locator(".collection")).toBeVisible();
    await page.locator(".volume").last().click();
    await expect(page.locator(".product:visible")).toHaveText(names.at(-1));
    await page.locator("header .word").click();
    await expect(page.locator(".dawn")).toBeVisible();
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
    expect(errors).toEqual([]);
  });
}

test("the mobile thesis zooms into the valley and back out", async ({ page }) => {
  test.skip(chapters.length < 3, "Only the middle chapters zoom in.");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/thesis/");
  const vista = page.locator("#vista");
  await painted(vista);
  const width = async () => (await vista.boundingBox()).width;
  const opening = await width();
  const pages = page.locator(".pagebtn");
  const middle = Math.floor(chapters.length / 2);
  const zoom = Number(await page.locator(".foliohead").nth(middle).getAttribute("data-zoom"));
  await pages.nth(middle).click();
  await expect.poll(width).toBeCloseTo(opening * zoom, 1);
  await pages.last().click();
  await expect.poll(width).toBeCloseTo(opening, 1);
});

test("the app index joins the covers and stays reachable from an app", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/apps/");
  await painted(page.locator(".volume canvas").first());
  await page.getByRole("link", { name: site.apps.open }).click();
  await expect(page.locator(".flight")).toHaveCount(slugs.length);
  await expect(page.locator(".flight")).toHaveCount(0);
  await page.locator(".listitem").first().click();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#crm")).toBeVisible();
  await page.locator(".flip a[href='#list']:visible").click();
  await expect(page.locator(".wideview")).toBeVisible();
  await page.reload();
  await painted(page.locator(".wideview canvas"));
  await page.getByRole("link", { name: site.apps.show }).click();
  await expect(page.locator(".flight")).toHaveCount(slugs.length);
  await expect(page.locator(".flight")).toHaveCount(0);
  await expect(page.locator("#covers")).toBeVisible();
  await page.goBack();
  await expect(page.locator(".wideview")).toBeVisible();
  await page.locator(".listitem").last().click();
  await page.keyboard.press("Escape");
  await expect(page).toHaveURL(/#list$/);
});

test("motion starts on scroll and book transitions settle", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await page.locator(".dawn .next").click();
  await expect(page.locator(".ambition.open")).toBeVisible();
  await expect
    .poll(() =>
      page
        .locator(".paperbird")
        .first()
        .evaluate((el) => el.getAnimations().length),
    )
    .toBeGreaterThan(0);
  await page.locator(".lights .next").click();
  await painted(page.locator(".volume canvas").first());
  await page.locator(".volume").first().click();
  await expect(page.locator(".record:visible")).toBeVisible();
  await expect(page.locator(".flight")).toHaveCount(0);
});

test("the first render has the illustrated views even while scripts are pending", async ({ page }) => {
  for (const [path, primary, alternate] of [
    ["/thesis/", ".foliohead:first-child", "#read"],
    ["/apps/", ".collection", ".registry"],
    ["/thesis/#read", "#read", "#leafview"],
    ["/apps/#list", ".registry", ".collection"],
    ...(chapters.length > 1 ? [[`/thesis/#${chapters.length}`, ".foliohead:last-child", ".foliohead:first-child"]] : []),
    ["/apps/#crm", "#crm", ".collection"],
  ]) {
    let release;
    const pending = new Promise((resolve) => {
      release = resolve;
    });
    await page.route("**/scripts/*.js", async (route) => {
      await pending;
      await route.continue();
    });
    try {
      await page.goto(path, { waitUntil: "commit" });
      const view = page.locator(primary);
      await expect(view).toBeVisible();
      await expect(page.locator(alternate)).toBeHidden();
      await expect(page.locator("main h1:visible")).toHaveCount(1);
      const before = await view.boundingBox();
      release();
      await page.waitForLoadState("load");
      expect(await view.boundingBox()).toEqual(before);
    } finally {
      release();
      await page.unrouteAll({ behavior: "wait" });
    }
  }
});

test("shared header, footer and legal contacts on all routes", async ({ page }) => {
  const { navigation, contact } = site;
  for (const path of ["/", "/thesis/", "/apps/", "/privacy/", "/imprint/", "/missing/"]) {
    await page.goto(path);
    await expect(page.locator("header nav a")).toHaveText([navigation.thesis, navigation.apps]);
    await expect(page.locator("footer nav a")).toHaveText([navigation.imprint, navigation.privacy, `${navigation.github} ↗`]);
    await expect(page.locator("header .word")).toHaveAttribute("href", "/");
    await expect(page.locator("footer .word")).toHaveAttribute("href", "/");
  }
  for (const path of ["imprint", "privacy"]) {
    await page.locator(`footer a[href="/${path}/"]`).click();
    await expect(page.locator("main h1")).toBeVisible();
    expect(await page.locator("address").innerText()).toBe([...contact.address, contact.email].join("\n"));
    await expect(page.locator("address a")).toHaveAttribute("href", `mailto:${contact.email}`);
  }
});

const homeSizes = [
  [390, 844],
  [768, 1024],
  [1080, 1920],
  [1280, 800],
  [1920, 1080],
  [2560, 1080],
  [2560, 1440],
  [3440, 1440],
  [3840, 2160],
];

test("homepage scenes span the screen and leave room for the full caption", async ({ page }) => {
  await page.goto("/");
  for (const [width, height] of homeSizes) {
    await page.setViewportSize({ width, height });
    const hero = await page.locator(".dawn").boundingBox();
    const art = await page.locator(".dayart").boundingBox();
    const caption = await page.locator(".dawn .caption").boundingBox();
    expect(Math.round(hero.y + hero.height)).toBeGreaterThanOrEqual(Math.min(height, 1080));
    // The caption covers the one-pixel seam at the bottom of the illustration.
    expect(caption.y).toBeGreaterThanOrEqual(art.y + art.height - 1);
    expect(caption.y + caption.height).toBeCloseTo(hero.y + hero.height, 0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    for (const scene of [".dawn", ".ambition", ".lights"]) {
      expect(await page.locator(scene).boundingBox()).toMatchObject({ width, x: 0 });
    }
  }
});

test("a short opening fits the first screen up to 1080px tall", async ({ page }) => {
  await page.goto("/");
  await page.locator(".dawn .deck").evaluate((deck) => {
    const paragraph = document.createElement("p");
    paragraph.textContent = "We build open-source software for mission-driven organizations.";
    deck.replaceChildren(paragraph);
  });
  for (const [width, height] of homeSizes) {
    await page.setViewportSize({ width, height });
    const hero = await page.locator(".dawn").boundingBox();
    expect(Math.round(hero.y + hero.height)).toBe(Math.min(height, 1080));
  }
});

test("homepage text and illustrations stay centered at desktop scale on larger monitors", async ({ page }) => {
  await page.goto("/");
  async function layout(width, height) {
    await page.setViewportSize({ width, height });
    return page.locator("h1, h2, .deck, .terrain, .study").evaluateAll((elements) =>
      elements.map((el) => {
        const box = el.getBoundingClientRect();
        return {
          offset: box.x - innerWidth / 2,
          width: box.width,
          height: box.height,
          fontSize: getComputedStyle(el).fontSize,
        };
      }),
    );
  }
  const desktop = await layout(1360, 1080);
  expect(await layout(1920, 1080)).toEqual(desktop);
  expect(await layout(3440, 1440)).toEqual(desktop);
  expect(await layout(3840, 2160)).toEqual(desktop);
});
