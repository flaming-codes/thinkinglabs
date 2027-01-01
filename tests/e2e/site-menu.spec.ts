import { expect, test } from "@playwright/test";

const routes = ["/", "/thoughts", "/posts/prompting-disciplines", "/agents"];

test.describe("site menu", () => {
  for (const route of routes) {
    test(`opens and closes with the keyboard on ${route}`, async ({ page }) => {
      await page.goto(route);
      const button = page.getByRole("button", { name: "Menu", exact: true });
      const menu = page.getByRole("dialog", { name: "Site menu" });
      await expect(menu).toBeHidden();

      await button.focus();
      await page.keyboard.press("Enter");
      await expect(menu).toBeVisible();
      await expect(menu.getByRole("button", { name: "Close" })).toBeFocused();
      await expect(menu.getByRole("link", { name: "thoughts", exact: true })).toBeVisible();
      await expect(page.locator("#main-content")).toHaveAttribute("inert");

      await page.keyboard.press("Escape");
      await expect(menu).toBeHidden();
      await expect(button).toBeFocused();
      await expect(page.locator("#main-content")).not.toHaveAttribute("inert");
    });
  }

  test("the button keeps a solid background of its own", async ({ page }) => {
    await page.goto("/thoughts");
    const button = page.getByRole("button", { name: "Menu", exact: true });
    const box = await button.boundingBox();
    expect(box!.height).toBeGreaterThanOrEqual(44);
    expect(box!.width).toBeGreaterThanOrEqual(44);
    const background = await button.evaluate((node) => getComputedStyle(node).backgroundColor);
    expect(background).toBe("rgb(255, 255, 255)");
  });

  test("covers the whole page with solid paper", async ({ page }) => {
    await page.goto("/posts/prompting-disciplines");
    await page.getByRole("button", { name: "Menu", exact: true }).click();
    const menu = page.getByRole("dialog", { name: "Site menu" });
    await expect(menu).toHaveCSS("opacity", "1");
    await expect(menu).toHaveCSS("background-color", "rgb(255, 255, 255)");
    await expect(menu).toHaveCSS("border-top-width", "0px");
    const box = await menu.boundingBox();
    const size = page.viewportSize()!;
    expect(box).toEqual({ x: 0, y: 0, width: size.width, height: size.height });
  });

  test("leads home", async ({ page }) => {
    await page.goto("/thoughts");
    await page.getByRole("button", { name: "Menu", exact: true }).click();
    await page
      .getByRole("dialog", { name: "Site menu" })
      .getByRole("link", { name: "home", exact: true })
      .click();
    await expect(page).toHaveURL(/\/$/);
  });

  test("marks the section the page belongs to", async ({ page }) => {
    await page.goto("/posts/prompting-disciplines");
    await page.getByRole("button", { name: "Menu", exact: true }).click();
    await expect(
      page.getByRole("navigation", { name: "Site navigation" }).locator("[aria-current]"),
    ).toHaveText("posts");
  });
});

test.describe("site menu without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("still opens", async ({ page }) => {
    await page.goto("/thoughts");
    await page.getByRole("button", { name: "Menu", exact: true }).click();
    await expect(page.locator("#tl-menu")).toBeVisible();
  });
});
