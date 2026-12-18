import { test, expect } from "@playwright/test";

test("Pavel's real contacts, QR modal and translations", async ({ page }) => {
  for (const [lang, text] of Object.entries({
    en: "Scan to connect",
    ru: "Отсканируйте, чтобы связаться",
    th: "สแกนเพื่อเชื่อมต่อ",
  })) {
    await page.goto(lang === "en" ? "/" : "/" + lang + "/");
    const footer = page.locator(".site-footer");
    await expect(footer.locator(".footer-share__contact")).toHaveCount(3);
    await expect(
      footer.locator(".footer-share__contact[href='tel:+79233906649']"),
    ).toHaveCount(1);
    await expect(
      footer.locator(
        ".footer-share__contact[href='https://t.me/WinnerInYourselfWar']",
      ),
    ).toHaveCount(1);
    await expect(
      footer.locator(
        ".footer-share__contact[href='https://github.com/PabloAlligator']",
      ),
    ).toHaveCount(1);
    const card = footer.locator("[data-qr-open]");
    await expect(card).toHaveText(text);
    await card.click();
    await expect(page.locator("#footer-qr-dialog")).toBeVisible();
    await expect(page.locator("#footer-qr-title")).toHaveText(text);
    await expect(page.locator("#footer-qr-dialog a")).toHaveAttribute(
      "href",
      "https://ps.shumdev.ru",
    );
    await page.locator("[data-qr-close]").click();
    await expect(page.locator("#footer-qr-dialog")).toBeHidden();
  }
});

test("Existing home, technologies and about plus new engineering section render", async ({
  page,
}) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  for (const id of ["home", "technologies", "about", "booking"])
    await expect(page.locator("#" + id)).toBeAttached();
  await expect(
    page.locator(".site-header__nav a[href='#booking']"),
  ).toBeVisible();
  expect(await page.evaluate(() => typeof window.gsap?.timeline)).toBe(
    "function",
  );
  await expect(page.locator(".hero__portrait")).toBeVisible();
  expect(errors).toEqual([]);
});

test("Orange ShumDev mark stays consistent across navigation and app icons", async ({
  page,
  request,
}) => {
  const logo = "/site/img/pwa/shumdev-mark.svg?v=ps2";
  const manifest = await (await request.get("/manifest.webmanifest")).json();
  expect(manifest.id).toBe("/pavel-portfolio");
  expect(manifest.icons.filter((icon) => icon.purpose === "maskable")).toHaveLength(2);
  for (const route of ["/", "/ru/", "/th/"]) {
    await page.goto(route);
    await expect(page.locator(".brand .brand__symbol")).toHaveCount(3);
    for (const brand of await page.locator(".brand").all()) {
      await expect(brand.locator("strong")).toHaveText("SHUMDEV");
      await expect(brand.locator("img")).toHaveAttribute("src", logo);
    }
    await expect(page.locator(".about__personal-mark")).toHaveAttribute("src", logo);
    await expect(page.locator(".booking__brand")).toHaveAttribute("src", logo);
    await expect(page.locator('link[rel="icon"][type="image/svg+xml"]')).toHaveAttribute("href", "/site/img/pwa/pavel-favicon.svg?v=ps2");
    await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute("href", "/site/img/pwa/pavel-180.png?v=ps2");
    await expect(page.locator("#pwa-install img")).toHaveAttribute("src", manifest.icons[0].src);
  }
  for (const entry of manifest.icons) {
    const response = await request.get(entry.src);
    expect(response.ok()).toBe(true);
    const png = await response.body();
    const size = Number(entry.sizes.split("x")[0]);
    expect(png.readUInt32BE(16)).toBe(size);
    expect(png.readUInt32BE(20)).toBe(size);
  }
  for (const size of [32, 64, 180]) {
    const resp = await request.get("/site/img/pwa/pavel-" + size + ".png");
    expect(resp.ok()).toBe(true);
    const png = await resp.body();
    expect(png.readUInt32BE(16)).toBe(size);
    expect(png.readUInt32BE(20)).toBe(size);
  }
  await page.setViewportSize({ width: 320, height: 640 });
  await expect(page.locator(".site-header .brand")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});
