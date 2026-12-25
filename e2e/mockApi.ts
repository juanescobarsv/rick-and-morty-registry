import type { Page } from "@playwright/test";

// The app must never leave localhost: GraphQL is fulfilled here, anything else is recorded and aborted.
const character = (id: number) => ({
  id: String(id),
  name: `Character ${id}`,
  species: "Human",
});

export async function mockApi(page: Page, baseURL: string | undefined) {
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
