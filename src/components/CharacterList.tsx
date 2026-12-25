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
  const { data, loading, error, fetchMore, refetch } = useQuery<
    GetCharactersData,
    GetCharactersVariables
  >(GET_CHARACTERS, {
    variables: { page: 1 },
    notifyOnNetworkStatusChange: true,
  });

  const [hasMore, setHasMore] = useState<boolean>(true);
  const [loadMoreFailed, setLoadMoreFailed] = useState(false);
  const isFetchingMore = useRef(false);
  const [requestsDone, setRequestsDone] = useState(0);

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
      // The new cards can be on screen before this line runs. Counting makes
      // the effect below check again whether they fill the window.
      setRequestsDone((count) => count + 1);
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

    const loadIfNearEnd = () => {
      const { scrollTop, scrollHeight, clientHeight } = container;
      if (scrollTop + clientHeight >= scrollHeight - 100) void loadMore();
    };

    // On a tall window the cards may not fill the list, and then it cannot scroll.
    loadIfNearEnd();
    container.addEventListener("scroll", loadIfNearEnd);
    window.addEventListener("resize", loadIfNearEnd);
    return () => {
      container.removeEventListener("scroll", loadIfNearEnd);
      window.removeEventListener("resize", loadIfNearEnd);
    };
  }, [
    loading,
    data,
    nextPage,
    loadMoreFailed,
    loadMore,
    requestsDone,
    scrollContainerRef,
  ]);

  if (error)
    return (
      <ErrorMessage
        message={`Error: ${error.message}`}
        // A second failure is shown through `error`.
        onRetry={() => void refetch().catch(() => {})}
      />
    );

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
