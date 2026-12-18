import { test, expect } from "@playwright/test";

test("Guest and owner share real reservations, reload and reset", async ({
  page,
}) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/#booking");
  await expect(page.locator("#booking-workspace")).toBeVisible();
  await expect(page.locator('[data-table-id="4"]')).toBeEnabled();
  if (process.env.CAPTURE_BOOKING)
    await page
      .locator("#booking")
      .screenshot({ path: "test-results/desktop-guest.png" });
  await page.locator("#booking-name").fill("Demo Visitor");
  await page.locator('[data-table-id="4"]').click();
  await page.locator("#booking-submit").click();
  await expect(page.locator("#booking-success")).toContainText("Thank you");
  await page.locator('[data-mode="owner"]').click();
  await expect(page.locator("#booking-total")).toHaveText("3");
  await expect(page.locator("#booking-new")).toHaveText("1");
  await expect(
    page.locator("#booking-list .booking__record").first(),
  ).toContainText("Demo Visitor");
  if (process.env.CAPTURE_BOOKING)
    await page
      .locator("#booking")
      .screenshot({ path: "test-results/desktop-owner.png" });
  await page.locator('[data-status="confirmed"]').click();
  await expect(page.locator("#booking-new")).toHaveText("0");
  await expect(page.locator("#booking-confirmed")).toHaveText("3");
  await page.reload();
  await expect(page.locator("#booking-success")).toContainText("confirmed");
  await expect(page.locator("#booking-submit")).toBeDisabled();
  await page.locator('[data-mode="owner"]').click();
  await expect(page.locator("#booking-total")).toHaveText("3");
  await page.locator("#booking-reset").click();
  await expect(page.locator("#booking-total")).toHaveText("2");
  expect(errors).toEqual([]);
});

test("Mobile, original navigation, all three languages and no overflow", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#booking");
  await expect(page.locator("#booking-workspace")).toBeVisible();
  await expect(page.locator("#booking-title")).toBeVisible();
  for (const language of ["ru", "th", "en"]) {
    await page.goto(language === "en" ? "/#booking" : "/" + language + "/#booking");
    await expect(page.locator("html")).toHaveAttribute("lang", language);
    await expect(page.locator("#booking-workspace")).toBeVisible();
    await expect(page.locator('[data-mode="owner"]')).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(overflow).toBe(false);
  }
  await page.locator('[data-mode="owner"]').click();
  await expect(page.locator("#booking-total")).toHaveText("2");
  if (process.env.CAPTURE_BOOKING)
    await page
      .locator("#booking")
      .screenshot({ path: "test-results/mobile-owner.png" });
  await expect(page.locator('.site-menu a[href="#booking"]')).toHaveCount(1);
});

test("Header navigation and booking layout fit desktop and narrow mobile", async ({
  page,
}) => {
  for (const width of [320, 390, 901, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/#home");
    for (const lang of ["en", "ru", "th"]) {
      await page.goto(lang === "en" ? "/#home" : "/" + lang + "/#home");
      await expect(page.locator("html")).toHaveAttribute("lang", lang);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
      ).toBe(true);
      if (width > 1150) {
        const overlapping = await page.evaluate(() => {
          const nav = document
            .querySelector(".site-header__nav")
            .getBoundingClientRect();
          const mark = document
            .querySelector(".site-header .brand")
            .getBoundingClientRect();
          const actions = document
            .querySelector(".site-header__actions")
            .getBoundingClientRect();
          return nav.left < mark.right - 1 || nav.right > actions.left + 1;
        });
        expect(overlapping, width + " " + lang).toBe(false);
      }
    }
  }
});

test("New section and footer align with Pavel's existing outer gutter", async ({
  page,
}) => {
  for (const width of [320, 390, 901, 1440, 1903]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/#booking");
    await expect(page.locator("#booking-workspace")).toBeVisible();
    const geometry = await page.evaluate(() => {
      const frame = document
        .querySelector(".booking__frame")
        .getBoundingClientRect();
      const footer = document
        .querySelector(".site-footer")
        .getBoundingClientRect();
      return {
        frame: { left: frame.left, right: frame.right },
        footer: { left: footer.left, right: footer.right },
      };
    });
    expect(
      Math.abs(geometry.frame.left - geometry.footer.left),
    ).toBeLessThanOrEqual(1);
    expect(
      Math.abs(geometry.frame.right - geometry.footer.right),
    ).toBeLessThanOrEqual(1);
  }
});

test("Styled dropdowns support pointer, keyboard and touch", async ({
  page,
  browser,
}) => {
  await page.goto("/#booking");
  const date = page.locator("#booking-date-trigger");
  await date.click();
  await expect(date).toHaveAttribute("aria-expanded", "true");
  const options = page.locator("#booking-date-options [role=option]");
  const secondDate = await page
    .locator("#booking-date option")
    .nth(1)
    .getAttribute("value");
  if (process.env.CAPTURE_BOOKING)
    await page
      .locator("#booking")
      .screenshot({ path: "test-results/dropdown.png" });
  await options.nth(1).click();
  await expect(page.locator("#booking-date")).toHaveValue(secondDate);
  await expect(date).toHaveAttribute("aria-expanded", "false");
  const time = page.locator("#booking-time-trigger");
  await time.focus();
  await time.press("ArrowDown");
  await time.press("Home");
  await time.press("ArrowDown");
  await time.press("Enter");
  await expect(page.locator("#booking-time")).toHaveValue(
    await page.locator("#booking-time option").nth(1).getAttribute("value"),
  );
  await time.press("Space");
  await time.press("Escape");
  await expect(time).toHaveAttribute("aria-expanded", "false");
  const padding = await date.evaluate((node) => [
    getComputedStyle(node).paddingLeft,
    getComputedStyle(node).paddingRight,
  ]);
  expect(padding[0]).toBe(padding[1]);
  const context = await browser.newContext({
    isMobile: true,
    hasTouch: true,
    viewport: { width: 390, height: 844 },
  });
  try {
    const mobile = await context.newPage();
    await mobile.goto("http://127.0.0.1:3107/#booking");
    const guests = mobile.locator("#booking-guests-trigger");
    await guests.tap();
    await mobile.locator("#booking-guests-options [role=option]").nth(1).tap();
    await expect(mobile.locator("#booking-guests")).toHaveValue(
      await mobile
        .locator("#booking-guests option")
        .nth(1)
        .getAttribute("value"),
    );
    await expect(guests).toHaveAttribute("aria-expanded", "false");
  } finally {
    await context.close();
  }
});

test("Two independent browser profiles never see each other's request", async ({
  page,
  browser,
}) => {
  async function book(p, name) {
    await p.goto("http://127.0.0.1:3107/#booking");
    await p.locator("#booking-name").fill(name);
    await p.locator('[data-table-id="4"]').click();
    await p.locator("#booking-submit").click();
    await expect(p.locator("#booking-success")).toBeVisible();
    await p.locator('[data-mode="owner"]').click();
    await expect(
      p.locator("#booking-list .booking__record").first(),
    ).toContainText(name);
    await expect(p.locator("#booking-total")).toHaveText("3");
  }
  await book(page, "First Visitor");
  const context = await browser.newContext();
  try {
    const other = await context.newPage();
    await other.goto("http://127.0.0.1:3107/#booking");
    await other.locator('[data-mode="owner"]').click();
    await expect(other.locator("#booking-total")).toHaveText("2");
    await expect(other.locator("#booking-list")).not.toContainText(
      "First Visitor",
    );
    await other.locator('[data-mode="guest"]').click();
    await book(other, "Second Visitor");
    await expect(other.locator("#booking-list")).not.toContainText(
      "First Visitor",
    );
    await page.reload();
    await page.locator('[data-mode="owner"]').click();
    await expect(page.locator("#booking-list")).not.toContainText(
      "Second Visitor",
    );
    await expect(
      page.locator("#booking-list .booking__record").first(),
    ).toContainText("First Visitor");
  } finally {
    await context.close();
  }
});

test("A failed refresh blocks stale actions until the retry returns fresh data", async ({ page }) => {
  await page.goto("/#booking");
  await expect(page.locator('[data-table-id="4"]')).toBeEnabled();
  await page.route(/\/api\/booking$/, route => route.abort("internetdisconnected"));
  await page.locator('[data-mode="owner"]').click();
  await expect(page.locator("#booking-notice")).toContainText("Could not connect");
  await expect(page.locator("#booking-reset")).toBeDisabled();
  await expect(page.locator('[data-table-id="4"]')).toBeDisabled();
  await page.unroute(/\/api\/booking$/);
  await page.locator("#booking-retry").click();
  await expect(page.locator("#booking-retry")).toBeHidden();
  await expect(page.locator("#booking-reset")).toBeEnabled();
  await expect(page.locator("#booking-total")).toHaveText("2");
  await page.locator('[data-mode="guest"]').click();
  await expect(page.locator('[data-table-id="4"]')).toBeEnabled();
});
