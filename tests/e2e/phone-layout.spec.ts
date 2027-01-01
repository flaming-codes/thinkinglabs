import { expect, test } from "@playwright/test";

/** Phone-sized touch viewport (iPhone 17 Pro class). */
test.use({ viewport: { width: 402, height: 874 }, hasTouch: true, isMobile: true });

const routes = [
  "/",
  "/thoughts",
  "/thoughts/agent-harness-is-the-new-ide",
  "/posts/prompting-disciplines",
  "/predictions/agent-marketplaces-succeed-app-stores",
  "/about",
  "/agents",
  "/predictions/calibration",
  "/brain-diff",
  "/cv",
];

test.describe("pages on a phone", () => {
  for (const route of routes) {
    test(`${route} fits the width`, async ({ page }) => {
      const response = await page.goto(route);
      expect(response?.status()).toBe(200);
      const widths = await page.evaluate(() => ({
        scroll: document.documentElement.scrollWidth,
        client: document.documentElement.clientWidth,
      }));
      expect(widths.scroll).toBeLessThanOrEqual(widths.client);
    });
  }

  test("the menu opens and closes by touch", async ({ page }) => {
    await page.goto("/agents");
    const menu = page.getByRole("dialog", { name: "Site menu" });
    await page.getByRole("button", { name: "Menu", exact: true }).tap();
    await expect(menu).toBeVisible();
    await menu.getByRole("button", { name: "Close" }).tap();
    await expect(menu).toBeHidden();
  });
});
