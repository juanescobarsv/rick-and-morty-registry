import { GET_CHARACTERS, GET_CHARACTER_DETAILS } from "../graphql/queries";

export const info = (next: number | null) => ({
  count: 4,
  pages: 2,
  next,
  prev: next === null ? 1 : null,
});

export const listMock = (page: number, ids: string[], next: number | null) => ({
  request: { query: GET_CHARACTERS, variables: { page } },
  result: {
    data: {
      characters: {
        __typename: "Characters",
        info: { __typename: "Info", ...info(next) },
        results: ids.map((id) => ({
          __typename: "Character",
          id,
          name: `Name ${id}`,
          species: `Species ${id}`,
        })),
      },
    },
  },
});

export const detailData = (episodes: number) => ({
  character: {
    __typename: "Character",
    id: "1",
    name: "Rick Sanchez",
    status: "Alive",
    species: "Human",
    gender: "Male",
    origin: { __typename: "Location", name: "Earth (C-137)" },
    location: { __typename: "Location", name: "Citadel of Ricks" },
    image: "https://example.test/rick.jpg",
    episode: Array.from({ length: episodes }, (_, i) => ({
      __typename: "Episode",
      id: String(i + 1),
      name: `Episode name ${i + 1}`,
      episode: `S01E0${i + 1}`,
    })),
  },
});

export const detailMock = (episodes: number, id = "1") => ({
  request: { query: GET_CHARACTER_DETAILS, variables: { id } },
  result: { data: detailData(episodes) },
});
