export type Theme = "light" | "dark";

// Reading or writing throws when the browser blocks storage for the site, and
// writing also throws when it is full. The theme then lasts until the page closes.
export function readTheme(): Theme {
  try {
    return localStorage.getItem("theme") === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}

export function saveTheme(theme: Theme) {
  try {
    localStorage.setItem("theme", theme);
  } catch {
    // Not saved; the current page still has it.
  }
}
