import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { mockApi } from "./mockApi";

const card = (page: Page, name: string) =>
  page.locator(".character-card").filter({
    has: page.getByText(name, { exact: true }),
  });
const details = (page: Page) =>
  page.getByRole("region", { name: "Character details" });

async function violations(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  return violations.flatMap(({ id, nodes }) =>
    nodes.map((node) => `${id}: ${node.target.join(" ")}`),
  );
}

for (const theme of ["light", "dark"]) {
  for (const width of [1440, 390]) {
    test(`axe finds nothing in the ${theme} theme at ${width}px`, async ({
      page,
      baseURL,
    }) => {
      const check = async (state: string) =>
        expect.soft(await violations(page), state).toEqual([]);
      await page.addInitScript(
        (value) => localStorage.setItem("theme", value),
        theme,
      );
      await page.setViewportSize({ width, height: 844 });
      await mockApi(page, baseURL);

      await page.goto("/");
      await expect(card(page, "Character 1")).toBeVisible();
      await check("list");

      await card(page, "Character 2").click();
      await expect(page.getByText("S01E01: Pilot")).toBeAttached();
      await page.mouse.move(0, 0);
      await page.waitForTimeout(300); // the hover colour fades
      await check("details");

      await page
        .locator(".sidebar")
        .evaluate((el) => el.scrollTo(0, el.scrollHeight));
      await expect(page.getByText("You've reached the end")).toBeVisible();
      await check("end of the list");

      let release = () => {};
      const held = new Promise<void>((resolve) => (release = resolve));
      await page.route("https://rickandmortyapi.com/graphql", async (route) => {
        await held;
        await route.abort();
      });
      await page.reload();
      await expect(page.getByText("Loading...")).toBeVisible();
      await check("loading");
      release();
      await expect(page.getByRole("alert")).toBeVisible();
      await check("error");
    });
  }
}

test("Enter on a character moves focus to its details, and one button leads back", async ({
  page,
  baseURL,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await mockApi(page, baseURL);
  await page.goto("/");
  const second = card(page, "Character 2");
  const heading = details(page).getByRole("heading", { name: "Character 2" });
  // Twice: the second time the character is already selected.
  for (let round = 0; round < 2; round++) {
    await second.focus();
    await page.keyboard.press("Enter");
    await expect(heading).toBeFocused();
    await page.keyboard.press("Tab");
    const back = page.getByRole("button", { name: "Back to the list" });
    await expect(back).toBeFocused();
    await expect(back).toBeInViewport({ ratio: 1 });
    await page.keyboard.press("Enter");
    await expect(second).toBeFocused();
  }
});

test("the details panel scrolls by keyboard", async ({ page, baseURL }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await mockApi(page, baseURL);
  await page.goto("/");
  await card(page, "Character 2").click();
  await expect(page.getByText("S01E01: Pilot")).toBeAttached();
  await details(page).focus();
  await expect(details(page)).toBeFocused();
  await page.keyboard.press("End");
  await expect
    .poll(() => details(page).evaluate((el) => el.scrollTop))
    .toBeGreaterThan(20);
});

test("a character that loads late does not take focus from where the user went", async ({
  page,
  baseURL,
}) => {
  await mockApi(page, baseURL);
  await page.goto("/");
  await expect(card(page, "Character 1")).toBeVisible();
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route("https://rickandmortyapi.com/graphql", async (route) => {
    await held;
    await route.fallback();
  });
  await card(page, "Character 1").focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  await expect(card(page, "Character 2")).toBeFocused();
  release();
  await expect(page.getByText("S01E01: Pilot")).toBeVisible();
  await expect(card(page, "Character 2")).toBeFocused();
});
