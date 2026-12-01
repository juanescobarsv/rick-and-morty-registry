import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import CharacterCard from "./CharacterCard";

describe("CharacterCard", () => {
  it("shows name and species and handles clicks", async () => {
    const onClick = vi.fn();
    render(
      <CharacterCard
        character={{ id: "1", name: "Morty", species: "Human" }}
        onClick={onClick}
        isSelected={false}
      />,
    );
    await userEvent.click(screen.getByText("Morty"));
    expect(screen.getByText("Human")).toBeInTheDocument();
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

describe("CharacterCard keyboard access", () => {
  it("is focusable and activates with Enter and Space", async () => {
    const onClick = vi.fn();
    render(
      <CharacterCard
        character={{ id: "1", name: "Morty", species: "Human" }}
        onClick={onClick}
        isSelected
      />,
    );
    const card = screen.getByRole("button", { pressed: true });
    await userEvent.tab();
    expect(card).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");
    expect(onClick).toHaveBeenCalledTimes(2);
  });
});
