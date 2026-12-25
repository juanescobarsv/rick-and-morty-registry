import React, { useCallback, useEffect, useRef, useState } from "react";
import { useQuery } from "@apollo/client";
import type {
  GetCharactersData,
  GetCharactersVariables,
  CharacterListItem,
} from "../graphql/queries";
import { GET_CHARACTERS } from "../graphql/queries";
import CharacterCard from "./CharacterCard";
import LoadingSpinner from "../utils/Loading.Spinner";
import ErrorMessage from "../utils/ErrorMessage";

interface CharacterListProps {
  onCharacterClick: (id: string) => void;
  selectedCharacterId: string | null;
  scrollContainerRef: React.RefObject<HTMLElement | null>;
}

const CharacterList: React.FC<CharacterListProps> = ({
  onCharacterClick,
  selectedCharacterId,
  scrollContainerRef,
}) => {
  const { data, loading, error, fetchMore } = useQuery<
    GetCharactersData,
    GetCharactersVariables
  >(GET_CHARACTERS, {
    variables: { page: 1 },
    notifyOnNetworkStatusChange: true,
  });

  const [hasMore, setHasMore] = useState<boolean>(true);
  const [loadMoreFailed, setLoadMoreFailed] = useState(false);
  const isFetchingMore = useRef(false);

  const nextPage = data?.characters.info.next;

  const loadMore = useCallback(async () => {
    if (!nextPage || isFetchingMore.current) return;
    isFetchingMore.current = true;
    setLoadMoreFailed(false);
    try {
      await fetchMore({
        variables: { page: nextPage },
        updateQuery: (prev, { fetchMoreResult }) => {
          if (!fetchMoreResult) return prev;
          return {
            characters: {
              ...fetchMoreResult.characters,
              results: [
                ...prev.characters.results,
                ...fetchMoreResult.characters.results,
              ],
            },
          };
        },
      });
    } catch {
      setLoadMoreFailed(true);
    } finally {
      isFetchingMore.current = false;
    }
  }, [fetchMore, nextPage]);

  useEffect(() => {
    if (loading || !data) return;
    if (!nextPage) {
      setHasMore(false);
      return;
    }
    // After a failure only the Retry button asks again, not every scroll event.
    if (loadMoreFailed) return;

    const container = scrollContainerRef.current;
    if (!container) return;

    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = container;
      if (scrollTop + clientHeight >= scrollHeight - 100) void loadMore();
    };

    container.addEventListener("scroll", handleScroll);
    return () => container.removeEventListener("scroll", handleScroll);
  }, [loading, data, nextPage, loadMoreFailed, loadMore, scrollContainerRef]);

  if (error) return <ErrorMessage message={`Error: ${error.message}`} />;

  return (
    <div className="character-list-container">
      {loading && !data ? (
        <LoadingSpinner />
      ) : (
        <div className="character-grid">
          {data?.characters?.results.map((character: CharacterListItem) => (
            <CharacterCard
              key={character.id}
              character={character}
              onClick={() => onCharacterClick(character.id)}
              isSelected={character.id === selectedCharacterId}
            />
          ))}
        </div>
      )}

      {loading && data && hasMore && <LoadingSpinner />}
      {loadMoreFailed && !loading && (
        <div className="load-more-error" role="alert">
          <p>Could not load more characters.</p>
          <button type="button" onClick={() => void loadMore()}>
            Retry
          </button>
        </div>
      )}
      {!hasMore && data && (
        <p
          style={{
            textAlign: "center",
            padding: "20px",
            color: "var(--text-secondary)",
          }}
        >
          You've reached the end of the list!
        </p>
      )}
      {!data?.characters?.results.length && !loading && !error && (
        <p
          style={{
            textAlign: "center",
            padding: "20px",
            color: "var(--text-secondary)",
          }}
        >
          No characters found.
        </p>
      )}
    </div>
  );
};

export default CharacterList;
