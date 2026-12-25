import client from "./apollo";
import { GET_CHARACTERS } from "./graphql/queries";
import { listMock } from "./test/fixtures";

afterEach(() => vi.unstubAllGlobals());

it("posts to the public API and keeps the answer in its cache", async () => {
  const { data } = listMock(1, ["1"], null).result;
  const fetchMock = vi.fn(async () => Response.json({ data }));
  vi.stubGlobal("fetch", fetchMock);

  const query = { query: GET_CHARACTERS, variables: { page: 1 } };
  expect((await client.query(query)).data).toEqual(data);
  expect((await client.query(query)).data).toEqual(data);

  expect(fetchMock).toHaveBeenCalledTimes(1);
  expect(fetchMock).toHaveBeenCalledWith(
    "https://rickandmortyapi.com/graphql",
    expect.objectContaining({ method: "POST" }),
  );
});
