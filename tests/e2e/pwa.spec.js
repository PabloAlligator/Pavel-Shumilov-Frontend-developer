import { test, expect } from "@playwright/test";

test("Installation offer appears after ten seconds and returns next visit", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto("/");
  const panel = page.locator("#pwa-install");
  await expect(panel).toBeHidden();
  await page.clock.runFor(9_000);
  await expect(panel).toBeHidden();
  await page.clock.runFor(1_100);
  await expect(panel).toBeVisible();
  await expect(panel.locator("a")).toHaveCount(0);
  await expect(panel.locator(".pwa-install__app")).toHaveCount(1);
  await expect(panel.locator("[data-pwa-install]")).toBeEnabled();
  // Each locale is a full document; verify the installation offer on the localized visit.
  await page.goto("/ru/");
  await expect(page).toHaveURL(/\/ru\/$/);
  await page.clock.runFor(10_100);
  await expect(panel.locator("h2")).toHaveText("Всегда под рукой");
  await expect(panel).toBeVisible();
  await panel.locator(".pwa-install__later").click();
  await expect(panel).toBeHidden();
  await page.clock.runFor(15_000);
  await expect(panel).toBeHidden();
  await page.reload();
  await expect(panel).toBeHidden();
  await page.clock.runFor(10_100);
  await expect(panel).toBeVisible();
});

test("Native installation prompt is used only after a click", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto("/");
  await page.evaluate(() => {
    window.__pwaPromptCalls = 0;
    const event = new Event("beforeinstallprompt", { cancelable: true });
    event.prompt = async () => {
      window.__pwaPromptCalls++;
    };
    event.userChoice = Promise.resolve({ outcome: "accepted" });
    window.dispatchEvent(event);
  });
  await page.clock.runFor(10_100);
  await expect(page.locator("#pwa-install")).toBeVisible();
  expect(await page.evaluate(() => window.__pwaPromptCalls)).toBe(0);
  await page.locator("[data-pwa-install]").click();
  expect(await page.evaluate(() => window.__pwaPromptCalls)).toBe(1);
  await expect(page.locator("#pwa-install")).toBeHidden();
  await expect(page.locator("[data-pwa-install]")).toBeDisabled();
});

test("Manifest, service worker, offline notice and no cached booking API", async ({
  page,
  context,
  request,
}) => {
  const manifest = await (await request.get("/manifest.webmanifest")).json();
  expect(manifest.id).toBe("/pavel-portfolio");
  expect(manifest.display).toBe("standalone");
  for (const icon of manifest.icons)
    expect((await request.get(icon.src)).ok()).toBe(true);
  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await expect
    .poll(() =>
      page.evaluate(() => Boolean(navigator.serviceWorker.controller)),
    )
    .toBe(true);
  const cdp = await context.newCDPSession(page);
  const info = await cdp.send("Page.getAppManifest");
  expect(info.errors.filter((error) => error.critical)).toEqual([]);
  const cached = await page.evaluate(async () => {
    const keys = await caches.keys();
    return (
      await Promise.all(
        keys.map(async (key) =>
          (await (await caches.open(key)).keys()).map(
            (req) => new URL(req.url).pathname,
          ),
        ),
      )
    ).flat();
  });
  expect(cached).toEqual(["/offline.html"]);
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator("main")).toContainText("You're offline");
});

test("Mobile offer fits narrow viewport with manual fallback", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "userAgent", { get: () => "iPhone" });
    window.addEventListener(
      "beforeinstallprompt",
      (event) => {
        event.preventDefault();
        event.stopImmediatePropagation();
      },
      true,
    );
  });
  await page.clock.install();
  await page.goto("/");
  await page.clock.runFor(10_100);
  await expect(page.locator("#pwa-install")).toBeVisible();
  await page.locator("[data-pwa-install]").click();
  await expect(page.locator(".pwa-install__help")).toContainText("In Safari");
  const rect = await page.locator("#pwa-install").boundingBox();
  expect(rect.x).toBeGreaterThanOrEqual(0);
  expect(rect.x + rect.width).toBeLessThanOrEqual(320);
  if (process.env.CAPTURE_PWA)
    await page.screenshot({ path: "test-results/pwa-mobile.png" });
});
