import { createRef } from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MockedProvider } from "@apollo/client/testing";
import CharacterList from "./CharacterList";
import { GET_CHARACTERS } from "../graphql/queries";
import { listMock } from "../test/fixtures";

function setup(
  mocks: unknown[],
  onClick = vi.fn(),
  selected: string | null = null,
) {
  const ref = createRef<HTMLElement>();
  render(
    <MockedProvider mocks={mocks as never}>
      <aside ref={ref} data-testid="scroller">
        <CharacterList
          onCharacterClick={onClick}
          selectedCharacterId={selected}
          scrollContainerRef={ref}
        />
      </aside>
    </MockedProvider>,
  );
  return { onClick };
}

function scrollToBottom(el: HTMLElement) {
  Object.defineProperty(el, "scrollHeight", {
    configurable: true,
    value: 1000,
  });
  Object.defineProperty(el, "clientHeight", { configurable: true, value: 500 });
  el.scrollTop = 450;
  fireEvent.scroll(el);
}

describe("CharacterList", () => {
  it("renders the first page and reports clicks", async () => {
    const { onClick } = setup([listMock(1, ["1", "2"], 2)], vi.fn(), "2");
    expect(screen.getByText("Loading...")).toBeInTheDocument();
    await userEvent.click(await screen.findByText("Name 1"));
    expect(onClick).toHaveBeenCalledWith("1");
    expect(screen.getByText("Name 2").closest(".character-card")).toHaveClass(
      "selected",
    );
    expect(
      screen.getByText("Name 1").closest(".character-card"),
    ).not.toHaveClass("selected");
  });

  it("loads the next page when scrolled near the bottom, then shows the end message", async () => {
    setup([listMock(1, ["1", "2"], 2), listMock(2, ["3", "4"], null)]);
    await screen.findByText("Name 1");
    scrollToBottom(screen.getByTestId("scroller"));
    expect(await screen.findByText("Name 4")).toBeInTheDocument();
    expect(screen.getByText("Name 1")).toBeInTheDocument();
    expect(
      await screen.findByText("You've reached the end of the list!"),
    ).toBeInTheDocument();
  });

  it("requests a page once when several scroll events arrive before it loads", async () => {
    const page2 = vi.fn(() => listMock(2, ["3"], null).result);
    const mock = { ...listMock(2, ["3"], null), result: page2 };
    setup([listMock(1, ["1", "2"], 2), mock, mock, mock]);
    await screen.findByText("Name 1");
    const el = screen.getByTestId("scroller");
    act(() => {
      for (let i = 0; i < 3; i++) scrollToBottom(el);
    });
    expect(await screen.findByText("Name 3")).toBeInTheDocument();
    await new Promise((r) => setTimeout(r, 50));
    expect(page2).toHaveBeenCalledTimes(1);
    expect(screen.getAllByText("Name 3")).toHaveLength(1);
  });

  it("keeps the list and offers a retry when the next page fails", async () => {
    setup([
      listMock(1, ["1", "2"], 2),
      {
        request: { query: GET_CHARACTERS, variables: { page: 2 } },
        error: new Error("offline"),
      },
      listMock(2, ["3"], null),
    ]);
    await screen.findByText("Name 1");
    scrollToBottom(screen.getByTestId("scroller"));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Could not load more characters.",
    );
    expect(screen.getByText("Name 1")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(await screen.findByText("Name 3")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("does not fetch more when far from the bottom", async () => {
    const page2 = vi.fn(() => listMock(2, ["2"], null).result);
    setup([
      listMock(1, ["1"], 2),
      { ...listMock(2, ["2"], null), result: page2 },
    ]);
    await screen.findByText("Name 1");
    const el = screen.getByTestId("scroller");
    Object.defineProperty(el, "scrollHeight", {
      configurable: true,
      value: 5000,
    });
    Object.defineProperty(el, "clientHeight", {
      configurable: true,
      value: 500,
    });
    fireEvent.scroll(el);
    await new Promise((r) => setTimeout(r, 50));
    expect(page2).not.toHaveBeenCalled();
    expect(screen.queryByText("Name 2")).not.toBeInTheDocument();
  });

  it("shows an empty state when the API returns no characters", async () => {
    setup([listMock(1, [], null)]);
    expect(await screen.findByText("No characters found.")).toBeInTheDocument();
  });

  it("shows the error message when the query fails", async () => {
    setup([
      {
        request: { query: GET_CHARACTERS, variables: { page: 1 } },
        error: new Error("offline"),
      },
    ]);
    expect(await screen.findByText("Error: offline")).toBeInTheDocument();
  });
});
