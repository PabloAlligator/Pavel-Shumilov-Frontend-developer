import { test, expect } from "@playwright/test";

const locales = [
  ["en", "/", "Pavel Shumilov"],
  ["ru", "/ru/", "Павел Шумилов"],
  ["th", "/th/", "พาเวล ชูมิลอฟ"],
];
const origin = "https://ps.shumdev.ru";

test("Every language is readable and navigable without JavaScript", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await context.newPage();
  for (const [lang, route, name] of locales) {
    await page.goto(route);
    await expect(page.locator("html")).toHaveAttribute("lang", lang);
    await expect(page.locator("#about-title")).toHaveText(name);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator(".tech-card")).toHaveCount(18);
    await expect(page.locator("#profile h3")).toHaveCount(4);
    await expect(page.locator("#profile-title")).toHaveText({
      en: "Professional profile", ru: "Профессиональный профиль", th: "ข้อมูลวิชาชีพ",
    }[lang]);
    await expect(page.locator(".site-footer [data-i18n=footerheading]")).toHaveText({
      en: "LET'S TALK.", ru: "ДАВАЙТЕ ОБСУДИМ.", th: "มาคุยกัน",
    }[lang]);
    await expect(page.locator("#profile")).toBeVisible();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", origin + route);
    await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(4);
    await expect(page.locator(".site-header [data-language][aria-current=page]")).toHaveAttribute("hreflang", lang);
  }
  await page.locator(".site-header [data-language=ru]").click();
  await expect(page).toHaveURL(/\/ru\/$/);
  await expect(page.locator("#about-title")).toHaveText("Павел Шумилов");
  await context.close();
});

test("Server pages and crawler resources return correct SEO signals", async ({ request }) => {
  for (const [lang, route] of locales) {
    const response = await request.get(route);
    expect(response.ok()).toBe(true);
    const markup = await response.text();
    expect(markup).toContain('lang="' + lang + '"');
    expect(markup).toContain(origin + route);
    const graph = JSON.parse(markup.match(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/)[1])["@graph"];
    expect(graph.find(x => x["@type"] === "ProfilePage").inLanguage).toBe(lang);
    expect(graph.find(x => x["@type"] === "Person")["@id"]).toBe(origin + "/#person");
  }
  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.ok()).toBe(true);
  for (const [, route] of locales) expect(await sitemap.text()).toContain("<loc>" + origin + route + "</loc>");
  expect(await (await request.get("/robots.txt")).text()).toContain("Sitemap: " + origin + "/sitemap.xml");
  expect((await request.get("/llms.txt")).ok()).toBe(true);
  expect((await request.get("/api/health")).headers()["x-robots-tag"]).toBe("noindex, nofollow");
  expect((await request.get("/offline.html")).headers()["x-robots-tag"]).toBe("noindex, nofollow");
  for (const [path, destination] of [["/index.html", "/"], ["/ru", "/ru/"], ["/th/index.html", "/th/"]]) {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status()).toBe(301);
    expect(response.headers().location).toBe(destination);
  }
});

 test("Language links preserve the document and update localized SEO", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => { window.__languageDocument = true; });
  await page.locator(".site-header [data-language=ru]").click();
  await expect(page).toHaveURL(/\/ru\/$/);
  await expect(page.locator("#about-title")).toHaveText("Павел Шумилов");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", origin + "/ru/");
  expect(await page.evaluate(() => window.__languageDocument)).toBe(true);
  await page.goBack();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  expect(await page.evaluate(() => window.__languageDocument)).toBe(true);
});
