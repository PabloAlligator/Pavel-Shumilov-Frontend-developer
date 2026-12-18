import { test, expect, devices } from "@playwright/test";

test("Touch navigation keeps native vertical scrolling and a horizontal technology gallery", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ ...devices["iPhone 13"], baseURL });
  const page = await context.newPage();
  await page.goto("/ru/");
  await expect(page.locator(".engineering-track")).not.toHaveClass(/is-spatial/);
  await expect(page.locator(".tech-mobile-hint")).toHaveText("Листайте карточки вбок");
  await expect(page.locator(".tech-card")).toHaveCount(18);
  const gallery = page.locator(".tech-cards");
  expect(await gallery.evaluate(el => el.scrollWidth > el.clientWidth)).toBe(true);
  await gallery.evaluate(el => { el.scrollLeft = el.clientWidth; });
  await expect.poll(() => gallery.evaluate(el => el.scrollLeft)).toBeGreaterThan(0);
  await page.locator("#profile").scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, 100));
  const stable = await page.evaluate(() => ({
    y: scrollY, top: document.querySelector("#profile").getBoundingClientRect().top + scrollY,
    height: document.querySelector(".engineering-track").offsetHeight
  }));
  // Simulate the visual-viewport notifications that Safari emits when its controls move.
  await page.evaluate(() => {
    for (let i = 0; i < 12; i++) {
      window.visualViewport?.dispatchEvent(new Event("resize"));
      window.dispatchEvent(new Event("resize"));
    }
  });
  await page.waitForTimeout(100);
  expect(await page.evaluate(() => ({
    y: scrollY, top: document.querySelector("#profile").getBoundingClientRect().top + scrollY,
    height: document.querySelector(".engineering-track").offsetHeight
  }))).toEqual(stable);
  for (const height of [720, 844, 700, 844]) {
    await page.setViewportSize({ width: 390, height });
    await expect(page.locator(".engineering-track")).not.toHaveClass(/is-spatial/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    expect(await page.locator(".engineering-track").evaluate(el => el.style.getPropertyValue("--scroll-distance"))).toBe("");
  }
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect(page.locator(".site-header")).not.toHaveClass(/site-header--hidden/);
  await page.locator(".site-header__toggle[aria-controls]").click();
  await expect(page.locator("#site-menu")).toBeVisible();
  await page.locator('.site-menu__nav a[href="#home"]').click();
  await expect(page.locator("#site-menu")).not.toBeVisible();
  await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(5);
  await context.close();
});

test("Desktop preserves the cinematic scene; resizing to a narrow screen releases it", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(page.locator(".engineering-track")).toHaveClass(/is-spatial/);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator(".engineering-track")).not.toHaveClass(/is-spatial/);
  await expect(page.locator(".technologies")).toBeVisible();
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page.locator(".engineering-track")).toHaveClass(/is-spatial/);
});
