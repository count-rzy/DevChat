export const THEME_STORAGE_KEY = "devchat-theme";
export const GLASS_STORAGE_KEY = "devchat-glass-intensity";
export const THEMES = ["system", "midnight", "crystal"];
export const GLASS_LEVELS = ["full", "balanced", "reduced"];

export function savedChoice(storage, key, choices, fallback) {
  try {
    const value = storage?.getItem(key);
    return choices.includes(value) ? value : fallback;
  } catch {
    return fallback;
  }
}

export function resolvedTheme(choice, prefersLight) {
  return choice === "system" ? (prefersLight ? "light" : "dark")
    : choice === "crystal" ? "light" : "dark";
}

export function usesGlisse(level) {
  return level === "full";
}
