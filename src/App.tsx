import { useState, useRef, useEffect } from "react";
import CharacterList from "./components/CharacterList";
import CharacterDetail from "./components/CharacterDetail";
import "./styles/App.css";
import "./styles/character-list.css";
import "./styles/character-details.css";
import "./styles/utils.css";
import "./styles/colors.css";
import "./styles/theme-toggle.css";

function App() {
  const [selectedCharacterId, setSelectedCharacterId] = useState<string | null>(
    null,
  );

  const sidebarRef = useRef<HTMLElement>(null);

  const detailRef = useRef<HTMLElement>(null);
  /** The card whose details are open: focus goes from it to the details, and back. */
  const openerRef = useRef<HTMLElement | null>(null);

  const handleCharacterClick = (id: string) => {
    openerRef.current = document.activeElement as HTMLElement | null;
    // Nothing loads for the character that is already open, so go to it directly.
    if (id === selectedCharacterId)
      detailRef.current?.querySelector("h2")?.focus();
    setSelectedCharacterId(id);
  };

  const [theme, setTheme] = useState<string>(() => {
    const savedTheme = localStorage.getItem("theme");
    return savedTheme || "light";
  });

  useEffect(() => {
    document.body.className = theme === "dark" ? "dark-mode" : "";
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prevTheme) => (prevTheme === "light" ? "dark" : "light"));
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Rick and Morty Registry</h1>
        <button
          className="theme-toggle-button"
          onClick={toggleTheme}
          aria-label="Toggle theme"
        >
          {theme === "light" ? (
            <span role="img" aria-label="Dark icon">
              🌙
            </span>
          ) : (
            <span role="img" aria-label="Light icon">
              ☀️
            </span>
          )}
        </button>
      </header>

      <main
        className={`content-area ${selectedCharacterId ? "has-selection" : ""}`}
      >
        <section className="sidebar" aria-label="Characters" ref={sidebarRef}>
          <CharacterList
            onCharacterClick={handleCharacterClick}
            selectedCharacterId={selectedCharacterId}
            scrollContainerRef={sidebarRef}
          />
        </section>

        {/* The key gives each character a new panel, so it opens scrolled to the top. */}
        <section
          className="main-content"
          aria-label="Character details"
          key={selectedCharacterId}
          ref={detailRef}
          // It scrolls and may hold nothing focusable, so the keyboard needs a way in.
          tabIndex={selectedCharacterId ? 0 : undefined}
        >
          <CharacterDetail
            characterId={selectedCharacterId}
            openerRef={openerRef}
          />
        </section>
      </main>
    </div>
  );
}

export default App;
