import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MockedProvider } from "@apollo/client/testing";
import CharacterDetail from "./CharacterDetail";
import { GET_CHARACTER_DETAILS } from "../graphql/queries";
import { detailMock } from "../test/fixtures";

const renderDetail = (id: string | null, mocks = [detailMock(7)]) =>
  render(
    <MockedProvider mocks={mocks}>
      <CharacterDetail characterId={id} />
    </MockedProvider>,
  );

describe("CharacterDetail", () => {
  it("shows a placeholder when nothing is selected", () => {
    renderDetail(null);
    expect(
      screen.getByText("Select a character to see the details"),
    ).toBeInTheDocument();
  });

  it("shows loading, then the character with at most 5 episodes", async () => {
    renderDetail("1");
    expect(screen.getByText("Loading...")).toBeInTheDocument();
    expect(
      await screen.findByRole("heading", { name: "Rick Sanchez" }),
    ).toBeInTheDocument();
    expect(screen.getByAltText("Rick Sanchez")).toHaveAttribute(
      "src",
      "https://example.test/rick.jpg",
    );
    expect(screen.getByText("Earth (C-137)")).toBeInTheDocument();
    expect(screen.getByText("Citadel of Ricks")).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(5);
    expect(screen.queryByText(/Episode name 6/)).not.toBeInTheDocument();
  });

  it("shows a message when the character has no episodes", async () => {
    renderDetail("1", [detailMock(0)]);
    expect(
      await screen.findByText("No episodes found for this character"),
    ).toBeInTheDocument();
  });

  it("shows a character whose origin and location the API does not know", async () => {
    const mock = detailMock(1);
    const character = { ...mock.result.data.character };
    renderDetail("1", [
      {
        ...mock,
        result: {
          data: { character: { ...character, origin: null, location: null } },
        },
      },
    ] as never);
    expect(
      await screen.findByRole("heading", { name: "Rick Sanchez" }),
    ).toBeInTheDocument();
    expect(screen.getAllByText("unknown")).toHaveLength(2);
  });

  it("shows not found when the API returns no character", async () => {
    renderDetail("9", [
      {
        request: { query: GET_CHARACTER_DETAILS, variables: { id: "9" } },
        result: { data: { character: null } },
      },
    ] as never);
    expect(await screen.findByText("Character not found")).toBeInTheDocument();
  });

  it("shows the error message on a network error, and can try again", async () => {
    renderDetail("1", [
      {
        request: { query: GET_CHARACTER_DETAILS, variables: { id: "1" } },
        error: new Error("boom"),
      },
      {
        request: { query: GET_CHARACTER_DETAILS, variables: { id: "1" } },
        error: new Error("boom again"),
      },
      detailMock(1),
    ] as never);
    expect(await screen.findByText("Error: boom")).toBeInTheDocument();
    expect(screen.getByText("Oops! Something went wrong.")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByText("Error: boom again")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(
      await screen.findByRole("heading", { name: "Rick Sanchez" }),
    ).toBeInTheDocument();
  });
});
