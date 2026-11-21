import { expect, test } from "@playwright/test";

// Phone-sized touch viewport (iPhone 17 Pro class). These pages scroll inside
// AppShell's `[data-tl-scroll]` container rather than the document.
test.use({ viewport: { width: 402, height: 874 }, hasTouch: true, isMobile: true });

const appShellRoutes = ["/agents", "/predictions/calibration", "/brain-diff"];

test.describe("AppShell pages on a phone", () => {
  for (const route of appShellRoutes) {
    test(`${route} fits the viewport width without the gutter HUD`, async ({ page }) => {
      const response = await page.goto(route);
      expect(response?.status()).toBe(200);

      const widths = await page.locator("[data-tl-scroll]").evaluate((scroller) => ({
        scroll: scroller.scrollWidth,
        client: scroller.clientWidth,
      }));
      expect(widths.scroll).toBeLessThanOrEqual(widths.client);

      // The "Selected" HUD needs a desktop gutter; on phones it would overlay copy.
      await expect(page.locator(".tl-selected-hud")).toBeHidden();
    });
  }

  test("the nav toggle closes the panel it opened", async ({ page }) => {
    await page.goto("/agents");
    const header = page.locator("[data-tl-nav]");
    const toggle = page.locator("[data-tl-nav-toggle]");

    await toggle.tap();
    await expect(header).toHaveAttribute("data-tl-nav-open", "true");

    // The open panel overlaps the toggle on phones; it must stay tappable.
    await toggle.tap();
    await expect(header).not.toHaveAttribute("data-tl-nav-open", "true");
  });
});
