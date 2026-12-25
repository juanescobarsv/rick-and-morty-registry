import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MockedProvider } from "@apollo/client/testing";
import App from "./App";
import { detailMock, listMock } from "./test/fixtures";

const renderApp = () =>
  render(
    <MockedProvider mocks={[listMock(1, ["1"], null), detailMock(2)] as never}>
      <App />
    </MockedProvider>,
  );

describe("App", () => {
  afterEach(() => vi.restoreAllMocks());

  it("toggles the theme and persists it", async () => {
    renderApp();
    const toggle = screen.getByRole("button", { name: "Toggle theme" });
    expect(document.body.className).toBe("");
    await userEvent.click(toggle);
    expect(document.body.className).toBe("dark-mode");
    expect(localStorage.getItem("theme")).toBe("dark");
    await userEvent.click(toggle);
    expect(document.body.className).toBe("");
    expect(localStorage.getItem("theme")).toBe("light");
  });

  it("starts in dark mode when saved", () => {
    localStorage.setItem("theme", "dark");
    renderApp();
    expect(document.body.className).toBe("dark-mode");
  });

  it("still renders and switches theme when the browser blocks storage", async () => {
    vi.spyOn(window, "localStorage", "get").mockImplementation(() => {
      throw new DOMException("Access is denied", "SecurityError");
    });
    renderApp();
    expect(await screen.findByText("Name 1")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Toggle theme" }));
    expect(document.body.className).toBe("dark-mode");
  });

  it("selecting a character shows its details", async () => {
    renderApp();
    expect(
      screen.getByText("Select a character to see the details"),
    ).toBeInTheDocument();
    await userEvent.click(await screen.findByText("Name 1"));
    expect(
      await within(
        screen.getByRole("region", { name: "Character details" }),
      ).findByRole("heading", { level: 2, name: "Rick Sanchez" }),
    ).toHaveFocus();
    await userEvent.click(
      screen.getByRole("button", { name: "Back to the list" }),
    );
    // The details and the list share one cached character, so the card has the new name too.
    expect(screen.getByRole("button", { name: /Rick Sanchez/ })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    expect(document.activeElement).toHaveClass("detail-name");
  });
});
