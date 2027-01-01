import { expect, test } from "@playwright/test";

test.describe("detail pages", () => {
  test("load component styles under CSP", async ({ page }) => {
    const cspViolations: string[] = [];
    page.on("console", (message) => {
      const text = message.text();
      if (text.includes("Content Security Policy") || text.includes("violates")) {
        cspViolations.push(text);
      }
    });

    const response = await page.goto("/thoughts/");
    expect(response, "listing response").not.toBeNull();
    expect(response!.status()).toBe(200);

    await page
      .getByRole("link", {
        name: "The agent harness is becoming the primary environment for software work",
      })
      .click();
    await expect(page).toHaveURL(/\/thoughts\/agent-harness-is-the-new-ide\/?$/);
    await expect(
      page.getByRole("heading", {
        name: "The agent harness is becoming the primary environment for software work",
      }),
    ).toBeVisible();
    await expect(page.locator(".detail-prose")).not.toHaveCSS("max-width", "none");

    const detailStyles = await page.locator("[data-glass-pane]").evaluate((node) => {
      const hero = getComputedStyle(node);
      const article = getComputedStyle(document.querySelector(".detail-prose")!);
      const nextParagraph = getComputedStyle(document.querySelector(".detail-prose p + p")!);

      return {
        heroHeight: hero.height,
        proseMaxWidth: article.maxWidth,
        paragraphMarginTop: nextParagraph.marginTop,
      };
    });

    expect(parseFloat(detailStyles.heroHeight)).toBeGreaterThan(0);
    expect(parseFloat(detailStyles.proseMaxWidth)).toBeGreaterThan(0);
    expect(parseFloat(detailStyles.paragraphMarginTop)).toBeGreaterThan(0);
    expect(cspViolations).toEqual([]);
  });
});
