import { expect, test, type Page } from "@playwright/test";

/** Left edges of the first line of text in every matching element, rounded to whole pixels. */
function textEdges(page: Page, selector: string): Promise<number[]> {
  return page.locator(selector).evaluateAll((nodes) => {
    const edges = nodes.map((node) => {
      const range = document.createRange();
      range.selectNodeContents(node);
      return Math.round(range.getClientRects()[0]?.left ?? -1);
    });
    return [...new Set(edges)];
  });
}

test.describe("one text column on a wide screen", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("the landing text stands below the links", async ({ page }) => {
    await page.goto("/");
    const links = await textEdges(page, "nav[aria-label='Site sections'] li:first-child a");
    const text = await textEdges(page, ".tl-row h2, .tl-row p, .tl-row li a");
    expect(text).toEqual(links);
  });

  for (const route of [
    "/posts/prompting-disciplines",
    "/claims/agent-harness-absorbs-complexity",
    "/about",
  ]) {
    test(`${route} keeps to the column and opens like the landing page`, async ({ page }) => {
      await page.goto(route);
      const pane = await page.locator("[data-glass-pane]").boundingBox();
      expect(pane!.x + pane!.width).toBeCloseTo(720, 0);
      const title = await page.locator("h1").boundingBox();
      expect(title!.x + title!.width / 2).toBeCloseTo(720, 0);
      expect(
        await textEdges(page, ".tl-foot > p, .tl-facts dt, .tl-row h2, .detail-prose > p"),
      ).toEqual([732]);
    });
  }
});
