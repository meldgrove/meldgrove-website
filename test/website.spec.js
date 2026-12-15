import { test, expect } from "@playwright/test";

const names = ["Hub", "CRM", "Event", "Helpdesk", "IAM", "Backup"];

async function painted(canvas) {
  await expect
    .poll(() => canvas.evaluate((node) => node.getContext("2d").getImageData(10, 10, 1, 1).data[3]))
    .toBe(255);
}
test("Workers serves each route and a real 404", async ({ request }) => {
  for (const path of ["/", "/thesis/", "/apps/"]) {
    const response = await request.get(path);
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("text/html");
    expect(response.headers()["x-content-type-options"]).toBe("nosniff");
  }
  const missing = await request.get("/unknown-page");
  expect(missing.status()).toBe(404);
  expect(await missing.text()).toContain("Page not found");
});

test("the letter and all six repositories work without JavaScript", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false });
  await page.goto("/");
  await expect(page.locator(".dayart svg")).toBeVisible();
  await page.getByText("Read our thesis").click();
  await expect(page.locator("#longread section")).toHaveCount(9);
  await page.getByText("Explore the apps").click();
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
      await expect(logo).toHaveAttribute("src", "/brand/meldgrove-logo-white.svg");
    await expect(page.locator("button")).toHaveCount(0);
    await page.getByText("Our mission").click();
    await expect(page.locator("#ambition")).toBeInViewport();
    await page.getByText("Read our thesis").click();
    await expect(page.locator("header img")).toHaveAttribute("src", "/brand/meldgrove-logo.svg");
    await painted(page.locator("#vista"));
    await page.locator(".advance").click();
    await expect(page.locator(".chapter")).toContainText("02 of 09");
    await page.keyboard.press("ArrowRight");
    await expect(page.locator(".chapter")).toContainText("03 of 09");
    await page.goBack();
    await expect(page.locator(".chapter")).toContainText("02 of 09");
    await page.getByText("Read the letter").click();
    await page.reload();
    await expect(page.locator("#longread .signed")).toHaveText("Meldgrove");
    await page.locator(".readnav a").click();
    const plain = (s) => s.replace(/\s+/g, " ").trim();
    for (let i = 0; i < 9; i++) {
      await page.locator(".pagebtn").nth(i).click();
      await expect(page.locator(".pagebtn").nth(i)).toHaveAttribute("aria-current", "page");
      const text = await page.locator(".foliohead h1,.lettercopy").allInnerTexts();
      expect(plain(text.join(" "))).toBe(
        plain(
          await page
            .locator("#longread section")
            .nth(i)
            .evaluate((el) => Array.from(el.children, (c) => c.textContent).join(" ")),
        ),
      );
    }
    await page.locator(".advance").click();
    await expect(page.locator(".volume")).toHaveCount(6);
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
      await expect(page.locator(".product")).toHaveText(name);
      await expect(page.locator(".source")).toHaveAttribute(
        "href",
        "https://github.com/meldgrove/" + name.toLowerCase(),
      );
      await expect(page.locator(".record p")).toHaveText(await page.locator(".summary").nth(i).textContent());
      await page.keyboard.press("ArrowRight");
    }
    await expect(page.locator(".product")).toHaveText("Hub");
    await page.keyboard.press("Escape");
    await expect(page.locator(".collection")).toBeVisible();
    await page.locator(".volume").last().click();
    await expect(page.locator(".product")).toHaveText("Backup");
    await page.locator(".word").click();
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
  await expect(page.locator(".record")).toBeVisible();
  await expect(page.locator(".flight")).toHaveCount(0);
});
