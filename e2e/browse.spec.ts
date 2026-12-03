import { expect, test } from "@playwright/test";

// The app must never hit the live API: every GraphQL request is fulfilled here.
const character = (id: number) => ({
  id: String(id),
  name: `Character ${id}`,
  species: "Human",
});

test("browse, paginate, open a character and switch theme against a mocked API", async ({
  page,
}) => {
  let liveCalls = 0;
  await page.route("**/rickandmortyapi.com/graphql", async (route) => {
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
              ...character(2),
              name: "Character 2",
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
    liveCalls++;
    return route.abort();
  });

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

  expect(liveCalls).toBe(0);
});
