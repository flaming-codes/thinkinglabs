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
        await textEdges(page, ".tl-foot p, .tl-facts dt, .tl-row h2, .detail-prose > p"),
      ).toEqual([732]);
    });
  }

  for (const route of ["/posts/prompting-disciplines", "/posts", "/thoughts"]) {
    test(`${route} keeps its facts below the first screen`, async ({ page }) => {
      await page.goto(route);
      const facts = await page.locator(".tl-facts-block").boundingBox();
      expect(facts!.y).toBeGreaterThanOrEqual(900 + 96);
    });
  }

  test("the thoughts open with a wide photo, the title on its lower edge and space below", async ({
    page,
  }) => {
    await page.goto("/thoughts");
    const pane = await page.locator("[data-glass-pane]").boundingBox();
    expect(pane!.width).toBeGreaterThan(1400);
    expect(pane!.width / pane!.height).toBeGreaterThan(2);
    const edge = pane!.y + pane!.height;
    expect(edge).toBeLessThan(600);
    const title = await page.locator("h1").boundingBox();
    expect(title!.x + title!.width / 2).toBeCloseTo(720, 0);
    expect(Math.abs(title!.y + title!.height / 2 - edge)).toBeLessThan(2);
  });

  test("both halves of a title scroll together", async ({ page }) => {
    await page.goto("/posts");
    const glass = page.locator(".tl-title-glass");
    test.skip(
      !(await glass
        .waitFor({ timeout: 8000 })
        .then(() => true)
        .catch(() => false)),
      "no graphics device",
    );
    const gap = () =>
      glass.evaluate(
        (node) =>
          node.getBoundingClientRect().top -
          document.querySelector("h1")!.getBoundingClientRect().top,
      );
    const before = await gap();
    await page.evaluate(() => scrollTo(0, 240));
    expect(await gap()).toBe(before);
    expect(await glass.evaluate((node) => Boolean(node.closest(".tl-glass")))).toBe(false);
  });
});

test("a thought of average length keeps its title on one line on phones", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/thoughts/agent-harnesses-will-move-onto-the-shelf");
  const { lines, size } = await page.locator("h1").evaluate((node) => {
    const range = document.createRange();
    range.selectNodeContents(node);
    return {
      lines: new Set([...range.getClientRects()].map((box) => Math.round(box.top))).size,
      size: Number.parseFloat(getComputedStyle(node).fontSize),
    };
  });
  expect(lines).toBe(1);
  expect(size).toBeGreaterThanOrEqual(16);
});
