import { test, expect } from "@playwright/test";
import spreads from "../src/thesis.json" with { type: "json" };

const pageTotal = String(spreads.length).padStart(2, "0");
const names = ["Hub", "CRM", "Helpdesk", "IAM", "Backup"];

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
  expect(await missing.text()).toContain("Page not found");
});

test("the full thesis and all app repositories work without JavaScript", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false });
  await page.goto("/");
  await expect(page.locator(".dayart svg")).toBeVisible();
  await page.getByText("Read our thesis").click();
  await expect(page.locator("#read")).toBeVisible();
  await expect(page.locator("#read section")).toHaveCount(spreads.length);
  await page.getByText("Explore the apps").click();
  await expect(page.locator(".registry")).toBeVisible();
  for (const [i, name] of names.entries()) {
    await expect(page.locator(".listitem").nth(i)).toHaveAttribute(
      "href",
      "https://github.com/meldgrove/" + name.toLowerCase(),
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
    await page.getByText("Our mission").click();
    await expect(page.locator("#ambition")).toBeInViewport();
    await page.getByText("Read our thesis").click();
    await expect(page.locator("header img")).toHaveAttribute("src", "/brand/meldgrove-logo.svg");
    await painted(page.locator("#vista"));
    await page.locator(".advance").click();
    await expect(page.locator(".chapter:visible")).toContainText(`02 of ${pageTotal}`);
    await page.keyboard.press("ArrowRight");
    await expect(page.locator(".chapter:visible")).toContainText(`03 of ${pageTotal}`);
    await page.goBack();
    await expect(page.locator(".chapter:visible")).toContainText(`02 of ${pageTotal}`);
    await page.getByText("Read full text").click();
    await page.reload();
    await expect(page.locator("#read h1")).toHaveText("We believe AI will reshape society.");
    await expect(page.locator("#read h2")).toHaveCount(spreads.length - 1);
    await page.locator(".readnav a").click();
    const plain = (s) => s.replace(/\s+/g, " ").trim();
    for (let i = 0; i < spreads.length; i++) {
      await page.locator(".pagebtn").nth(i).click();
      await expect(page.locator(".pagebtn").nth(i)).toHaveAttribute("aria-current", "page");
      const text = await page.locator(".foliohead:visible h1,.foliohead:visible .lettercopy").allInnerTexts();
      expect(plain(text.join(" "))).toBe(
        plain(
          await page
            .locator("#read section")
            .nth(i)
            .evaluate((el) => Array.from(el.children, (c) => c.textContent).join(" ")),
        ),
      );
    }
    await page.locator(".advance").click();
    await expect(page.locator(".volume")).toHaveCount(names.length);
    await expect(page.locator("header img")).toHaveAttribute("src", "/brand/meldgrove-logo.svg");
    await painted(page.locator(".volume canvas").first());
    await page.locator("#join").click();
    await painted(page.locator(".wideview canvas"));
    await page.locator("#join").click();
    await page.getByRole("link", { name: "App index" }).click();
    await expect(page.locator(".registry")).toBeVisible();
    await page.locator(".listitem").first().click();
    for (const [i, name] of names.entries()) {
      if (i === 2) await page.reload();
      await expect(page.locator(".product:visible")).toHaveText(name);
      await expect(page.locator(".source:visible")).toHaveAttribute(
        "href",
        "https://github.com/meldgrove/" + name.toLowerCase(),
      );
      await expect(page.locator(".record:visible p")).toHaveText(
        await page.locator(".summary").nth(i).textContent(),
      );
      await page.keyboard.press("ArrowRight");
    }
    await expect(page.locator(".product:visible")).toHaveText("Hub");
    await page.keyboard.press("Escape");
    await expect(page.locator(".collection")).toBeVisible();
    await page.locator(".volume").last().click();
    await expect(page.locator(".product:visible")).toHaveText("Backup");
    await page.locator("header .word").click();
    await expect(page.locator(".dawn")).toBeVisible();
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
    expect(errors).toEqual([]);
  });
}

test("motion starts on scroll and book transitions settle", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await page.getByText("Our mission").click();
  await expect(page.locator(".ambition.open")).toBeVisible();
  await expect
    .poll(() =>
      page
        .locator(".paperbird")
        .first()
        .evaluate((el) => el.getAnimations().length),
    )
    .toBeGreaterThan(0);
  await page.getByText("Explore the apps").click();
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
    ["/thesis/#6", '[data-page="6"]', ".foliohead:first-child"],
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
  for (const path of ["/", "/thesis/", "/apps/", "/privacy/", "/imprint/", "/missing/"]) {
    await page.goto(path);
    await expect(page.locator("header nav a")).toHaveText(["Thesis", "Apps"]);
    await expect(page.locator("footer nav a")).toHaveText(["Imprint", "Privacy", "GitHub ↗"]);
    await expect(page.locator("header .word")).toHaveAttribute("href", "/");
    await expect(page.locator("footer .word")).toHaveAttribute("href", "/");
  }
  for (const label of ["Imprint", "Privacy"]) {
    await page.locator("footer").getByRole("link", { name: label }).click();
    await expect(page.locator("main h1")).toHaveText(label);
    await expect(page.locator("address")).toContainText("Simon Schubert\nc/o ", { useInnerText: true });
    await expect(page.locator("address a")).toHaveAttribute("href", "mailto:webmaster@meldgrove.org");
  }
});

test("homepage scenes span the screen and the opening fits up to 1080px tall", async ({ page }) => {
  await page.goto("/");
  for (const [width, height] of [
    [390, 844],
    [768, 1024],
    [1080, 1920],
    [1280, 800],
    [1920, 1080],
    [2560, 1080],
    [2560, 1440],
    [3440, 1440],
    [3840, 2160],
  ]) {
    await page.setViewportSize({ width, height });
    const hero = await page.locator(".dawn").boundingBox();
    expect(Math.round(hero.y + hero.height)).toBe(Math.min(height, 1080));
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    for (const scene of [".dawn", ".ambition", ".lights"]) {
      expect(await page.locator(scene).boundingBox()).toMatchObject({ width, x: 0 });
    }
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
