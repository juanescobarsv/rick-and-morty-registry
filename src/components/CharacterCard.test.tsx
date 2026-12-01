import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import CharacterCard from "./CharacterCard";

describe("CharacterCard", () => {
  it("shows name and species and handles clicks", async () => {
    vi.spyOn(console, "log").mockImplementation(() => {});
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
