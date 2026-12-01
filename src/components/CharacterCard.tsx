import React from "react";
import type { CharacterListItem } from "../graphql/queries";

interface CharacterCardProps {
  character: CharacterListItem;
  onClick: () => void;
  isSelected: boolean;
}

const CharacterCard: React.FC<CharacterCardProps> = ({
  character,
  onClick,
  isSelected,
}) => {
  return (
    <div
      className={`character-card ${isSelected ? "selected" : ""}`}
      role="button"
      tabIndex={0}
      aria-pressed={isSelected}
      onClick={onClick}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onClick();
        }
      }}
    >
      <div>
        <h3 className="character-card-name">{character.name}</h3>
        <p className="character-card-species">{character.species}</p>
      </div>
      <span className="character-card-arrow">&gt;</span>
    </div>
  );
};

export default CharacterCard;
