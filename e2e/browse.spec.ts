import { expect, test, type Page } from "@playwright/test";

// The app must never leave localhost: GraphQL is fulfilled here, anything else is recorded and aborted.
const character = (id: number) => ({
  id: String(id),
  name: `Character ${id}`,
  species: "Human",
});

async function mockApi(page: Page, baseURL: string | undefined) {
  const unmocked: string[] = [];
  await page.route("**/*", async (route) => {
    const url = route.request().url();
    if (new URL(url).origin === new URL(baseURL!).origin)
      return route.continue();
    if (url !== "https://rickandmortyapi.com/graphql") {
      unmocked.push(url);
      return route.abort();
    }
    const { operationName, variables } = route.request().postDataJSON();
    if (operationName === "GetCharacters") {
      const first = variables.page === 1;
      const ids = first
        ? Array.from({ length: 30 }, (_, i) => i + 1)
        : [31, 32];
      return route.fulfill({
        json: {
          data: {
            characters: {
              __typename: "Characters",
              info: {
                __typename: "Info",
                count: 32,
                pages: 2,
                next: first ? 2 : null,
                prev: first ? null : 1,
              },
              results: ids.map((id) => ({
                __typename: "Character",
                ...character(id),
              })),
            },
          },
        },
      });
    }
    if (operationName === "GetCharacterDetails") {
      return route.fulfill({
        json: {
          data: {
            character: {
              __typename: "Character",
              ...character(Number(variables.id)),
              status: "Alive",
              gender: "Male",
              origin: { __typename: "Location", name: "Earth" },
              location: { __typename: "Location", name: "Citadel" },
              image:
                "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==",
              episode: [
                {
                  __typename: "Episode",
                  id: "1",
                  name: "Pilot",
                  episode: "S01E01",
                },
              ],
            },
          },
        },
      });
    }
    unmocked.push(`${url} ${operationName}`);
    return route.abort();
  });
  return unmocked;
}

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
      .locator("main")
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
      .locator("main")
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
  const panel = page.locator("main");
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
