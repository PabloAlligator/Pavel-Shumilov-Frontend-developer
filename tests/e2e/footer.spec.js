import { test, expect } from "@playwright/test";

test("Pavel's real contacts, QR modal and translations", async ({ page }) => {
  for (const [lang, text] of Object.entries({
    en: "Scan to connect",
    ru: "Отсканируйте, чтобы связаться",
    th: "สแกนเพื่อเชื่อมต่อ",
  })) {
    await page.goto("/");
    await page.evaluate(
      (lang) =>
        window.shumdevLanguage &&
        document
          .querySelector(".site-header [data-language='" + lang + "']")
          .click(),
      lang,
    );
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

test("Personal PS mark stays consistent across navigation and app icons", async ({
  page,
  request,
}) => {
  await page.goto("/");
  for (const brand of await page.locator(".brand").all()) {
    await expect(brand.locator("strong")).toHaveText("PS.");
    await expect(brand.locator("small")).toHaveText("SHUMDEV");
  }
  await expect(page.locator(".about__personal-mark")).toHaveText("PS.");
  await expect(page.locator(".booking__brand")).toHaveText("PS.");
  const manifest = await (await request.get("/manifest.webmanifest")).json();
  const icon = manifest.icons[0].src;
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute("href", icon);
  await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute(
    "href",
    icon,
  );
  await expect(page.locator("#pwa-install img")).toHaveAttribute("src", icon);
  for (const entry of manifest.icons) {
    expect((await request.get(entry.src)).ok()).toBe(true);
  }
  await page.setViewportSize({ width: 320, height: 640 });
  await expect(page.locator(".site-header .brand")).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
});
