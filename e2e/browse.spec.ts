import { expect, test } from "@playwright/test";
import { mockApi } from "./mockApi";

test("browse, paginate, open a character and switch theme against a mocked API", async ({
  page,
  baseURL,
}) => {
  const unmocked = await mockApi(page, baseURL);

  await page.goto("/");
  await expect(page.getByText("Character 1", { exact: true })).toBeVisible();

  await page
    .locator(".sidebar")
    .evaluate((el) => el.scrollTo(0, el.scrollHeight));
  await expect(page.getByText("Character 32", { exact: true })).toBeVisible();
  await expect(
    page.getByText("You've reached the end of the list!"),
  ).toBeVisible();

  await page.getByText("Character 2", { exact: true }).click();
  await expect(
    page
      .getByRole("region", { name: "Character details" })
      .getByRole("heading", { level: 2, name: "Character 2" }),
  ).toBeVisible();
  await expect(page.getByText("S01E01: Pilot")).toBeVisible();

  await page.getByRole("button", { name: "Toggle theme" }).click();
  await expect(page.locator("body")).toHaveClass("dark-mode");
  await page.reload();
  await expect(page.locator("body")).toHaveClass("dark-mode");

  expect(unmocked).toEqual([]);
});

test("on a phone the list fills the screen until a character is opened", async ({
  page,
  baseURL,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const unmocked = await mockApi(page, baseURL);
  await page.goto("/");
  await expect(page.getByText("Character 1", { exact: true })).toBeVisible();
  const listHeight = async () =>
    (await page.locator(".sidebar").boundingBox())!.height;
  expect(await listHeight()).toBeGreaterThan(700);

  await page.getByText("Character 2", { exact: true }).click();
  await expect(
    page
      .getByRole("region", { name: "Character details" })
      .getByRole("heading", { level: 2, name: "Character 2" }),
  ).toBeInViewport();
  expect(await listHeight()).toBeGreaterThan(250);
  expect(unmocked).toEqual([]);
});

test("a newly opened character shows its details from the top", async ({
  page,
  baseURL,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await mockApi(page, baseURL);
  await page.goto("/");
  const panel = page.getByRole("region", { name: "Character details" });
  const open = async (name: string) => {
    await page.locator(".sidebar").getByText(name, { exact: true }).click();
    await expect(
      panel.getByRole("heading", { level: 2, name, exact: true }),
    ).toBeAttached();
  };
  const scrollTop = () => panel.evaluate((el) => el.scrollTop);
  // Load both first: a cached character replaces the old one without a loading state.
  await open("Character 3");
  await open("Character 2");
  await panel.evaluate((el) => el.scrollTo(0, el.scrollHeight));
  expect(await scrollTop()).toBeGreaterThan(20);

  await open("Character 3");
  expect(await scrollTop()).toBe(0);
  await expect(
    panel.getByRole("heading", { level: 2, name: "Character 3" }),
  ).toBeInViewport({ ratio: 1 });
});

test("a window taller than the first page still loads the whole list", async ({
  page,
  baseURL,
}) => {
  await page.setViewportSize({ width: 1440, height: 4000 });
  await mockApi(page, baseURL);
  await page.goto("/");
  await expect(page.getByText("Character 32", { exact: true })).toBeVisible();
  await expect(
    page.getByText("You've reached the end of the list!"),
  ).toBeVisible();
});

test("the page works when the browser blocks storage", async ({
  page,
  baseURL,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new DOMException("Access is denied", "SecurityError");
      },
    });
  });
  await mockApi(page, baseURL);
  await page.goto("/");
  await expect(page.getByText("Character 1", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Toggle theme" }).click();
  await expect(page.locator("body")).toHaveClass("dark-mode");
});
