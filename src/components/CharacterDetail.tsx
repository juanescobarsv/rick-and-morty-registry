import React, { useEffect, useRef } from "react";
import { useQuery } from "@apollo/client";
import type {
  CharacterDetailItem,
  GetCharacterDetailsData,
  GetCharacterDetailsVariables,
} from "../graphql/queries";
import { GET_CHARACTER_DETAILS } from "../graphql/queries";
import LoadingSpinner from "../utils/Loading.Spinner";
import ErrorMessage from "../utils/ErrorMessage";

interface CharacterDetailProps {
  characterId: string | null;
  /** The card that opened these details. */
  openerRef?: React.RefObject<HTMLElement | null>;
}

const CharacterDetail: React.FC<CharacterDetailProps> = ({
  characterId,
  openerRef,
}) => {
  const { loading, error, data, refetch } = useQuery<
    GetCharacterDetailsData,
    GetCharacterDetailsVariables
  >(GET_CHARACTER_DETAILS, {
    variables: { id: characterId || "" },
    skip: !characterId,
    notifyOnNetworkStatusChange: true,
  });

  const headingRef = useRef<HTMLHeadingElement>(null);
  const loadedId = data?.character?.id;
  useEffect(() => {
    // Leave focus alone if the user moved on while the details were loading.
    if (loadedId && openerRef?.current === document.activeElement)
      headingRef.current?.focus({ preventScroll: true });
  }, [loadedId, openerRef]);

  if (!characterId) {
    return (
      <div className="character-detail-placeholder">
        <p>Select a character to see the details</p>
      </div>
    );
  }

  if (loading) return <LoadingSpinner />;
  if (error)
    return (
      <ErrorMessage
        message={`Error: ${error.message}`}
        onRetry={() => {
          // The button goes away; from the card, focus moves on to the details.
          openerRef?.current?.focus();
          // A second failure is shown through `error`.
          void refetch().catch(() => {});
        }}
      />
    );

  const character: CharacterDetailItem | null | undefined = data?.character;

  if (!character) {
    return (
      <div className="character-detail-not-found">
        <p>Character not found</p>
      </div>
    );
  }

  const episodesToDisplay = character.episode.slice(0, 5);

  return (
    <div className="character-detail-container">
      <h2 className="detail-name" ref={headingRef} tabIndex={-1}>
        {character.name}
      </h2>
      <button
        type="button"
        className="back-to-list"
        onClick={() => openerRef?.current?.focus()}
      >
        Back to the list
      </button>

      <img
        src={character.image}
        alt={character.name}
        className="detail-image"
        width={200}
        height={200}
        decoding="async"
      />

      <div className="detail-section">
        <h3>General Information</h3>
        <p>
          <strong>Status:</strong> {character.status}
        </p>
        <p>
          <strong>Species:</strong> {character.species}
        </p>
        <p>
          <strong>Gender:</strong> {character.gender}
        </p>
      </div>

      <div className="detail-section">
        <h3>Origin & Location</h3>
        <p>
          <strong>Origin:</strong> {character.origin?.name ?? "unknown"}
        </p>
        <p>
          <strong>Last Known Location:</strong>{" "}
          {character.location?.name ?? "unknown"}
        </p>
      </div>

      <div className="detail-section">
        <h3>Episodes</h3>
        {episodesToDisplay.length > 0 ? (
          <ul className="episode-list">
            {episodesToDisplay.map((ep) => (
              <li key={ep.id}>
                {ep.episode}: {ep.name}
              </li>
            ))}
          </ul>
        ) : (
          <p>No episodes found for this character</p>
        )}
      </div>
    </div>
  );
};

export default CharacterDetail;
