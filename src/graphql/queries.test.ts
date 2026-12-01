import { print } from "graphql";
import { GET_CHARACTERS, GET_CHARACTER_DETAILS } from "./queries";

describe("GraphQL operations", () => {
  it("GET_CHARACTERS pages by an Int! variable and selects pagination info", () => {
    const q = print(GET_CHARACTERS);
    expect(q).toContain("query GetCharacters($page: Int!)");
    for (const f of ["count", "pages", "next", "prev", "species"])
      expect(q).toContain(f);
  });

  it("GET_CHARACTER_DETAILS takes an ID! and selects the fields the UI renders", () => {
    const q = print(GET_CHARACTER_DETAILS);
    expect(q).toContain("query GetCharacterDetails($id: ID!)");
    for (const f of [
      "status",
      "gender",
      "origin",
      "location",
      "image",
      "episode",
    ])
      expect(q).toContain(f);
  });
});
