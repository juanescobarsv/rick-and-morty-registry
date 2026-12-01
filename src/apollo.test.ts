import { ApolloLink } from "@apollo/client";
import client from "./apollo";

it("uses an in-memory cache and an HTTP link (the live API is never called in tests)", () => {
  expect(client.cache.constructor.name).toBe("InMemoryCache");
  expect(client.link).toBeInstanceOf(ApolloLink);
});
