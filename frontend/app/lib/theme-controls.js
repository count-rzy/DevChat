"use client";

import { useEffect, useSyncExternalStore } from "react";
import { GLASS_LEVELS, GLASS_STORAGE_KEY, resolvedTheme, savedChoice, THEMES, THEME_STORAGE_KEY } from "./theme.mjs";
import { getPreferredLanguage, subscribeToLanguage, translations } from "./translations";
import styles from "./theme-controls.module.css";

const subscribeTheme = (callback) => {
  window.addEventListener("storage", callback);
  window.addEventListener("devchat-theme-change", callback);
  const media = window.matchMedia("(prefers-color-scheme: light)");
  media.addEventListener("change", callback);
  const accessibility = [window.matchMedia("(prefers-reduced-motion: reduce)"), window.matchMedia("(prefers-reduced-transparency: reduce)")];
  accessibility.forEach((query) => query.addEventListener("change", callback));
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("devchat-theme-change", callback);
    media.removeEventListener("change", callback);
    accessibility.forEach((query) => query.removeEventListener("change", callback));
  };
};

const getTheme = () => {
  try { return savedChoice(window.localStorage, THEME_STORAGE_KEY, THEMES, "system"); }
  catch { return "system"; }
};
const getGlass = () => {
  try { return savedChoice(window.localStorage, GLASS_STORAGE_KEY, GLASS_LEVELS, "balanced"); }
  catch { return "balanced"; }
};
const serverTheme = () => "system";
const serverGlass = () => "balanced";
const getEffectiveGlass = () => {
  if (window.matchMedia("(prefers-reduced-transparency: reduce)").matches) return "reduced";
  const selected = getGlass();
  return selected === "full" && window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "balanced" : selected;
};

export function useGlassIntensity() {
  return useSyncExternalStore(subscribeTheme, getEffectiveGlass, serverGlass);
}

function AppearanceSelect({ label, value, items, onValueChange, compact }) {
  if (!compact) return <div className={styles.segmented} role="group" aria-label={label} style={{ "--segment": items.findIndex(item => item.value === value) }}>
    <span className={styles.segmentIndicator} aria-hidden="true" />
    {items.map((item, index) => <button key={item.value} type="button" aria-pressed={value === item.value} tabIndex={value === item.value ? 0 : -1}
      onClick={() => onValueChange(item.value)} onKeyDown={event => {
        const direction = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
        if (!direction && event.key !== "Home" && event.key !== "End") return;
        event.preventDefault();
        const next = event.key === "Home" ? 0 : event.key === "End" ? items.length - 1 : (index + direction + items.length) % items.length;
        onValueChange(items[next].value);
        event.currentTarget.parentElement.querySelectorAll("button")[next].focus();
      }}>{item.label}</button>)}
  </div>;
  return <select aria-label={label} value={value} onChange={(event) => onValueChange(event.target.value)}>
    {items.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
  </select>;
}

export function ThemeProvider({ children }) {
  const theme = useSyncExternalStore(subscribeTheme, getTheme, serverTheme);
  const glass = useGlassIntensity();
  const prefersLight = useSyncExternalStore(
    subscribeTheme,
    () => window.matchMedia("(prefers-color-scheme: light)").matches,
    () => false,
  );

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = resolvedTheme(theme, prefersLight);
    root.dataset.glassIntensity = glass;
    if (glass === "reduced" || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      document.getAnimations().forEach(animation => animation.cancel());
    }
  }, [theme, glass, prefersLight]);

  return children;
}

export function ThemeControls({ compact = false }) {
  const theme = useSyncExternalStore(subscribeTheme, getTheme, serverTheme);
  const glass = useSyncExternalStore(subscribeTheme, getGlass, serverGlass);
  const language = useSyncExternalStore(subscribeToLanguage, getPreferredLanguage, () => "en");
  const t = translations[language];
  const setChoice = (key, value) => {
    window.localStorage.setItem(key, value);
    window.dispatchEvent(new Event("devchat-theme-change"));
  };

  return (
    <div className={`${styles.controls} ${compact ? styles.compact : ""}`}>
      <div className={styles.control}>
        <span>{t.appearance}</span>
        <AppearanceSelect compact={compact} label={t.appearance} value={theme} onValueChange={(value) => setChoice(THEME_STORAGE_KEY, value)} items={[
          { value: "system", label: t.themeSystem },
          { value: "midnight", label: t.themeMidnight },
          { value: "crystal", label: t.themeCrystal },
        ]} />
      </div>
      <div className={styles.control}>
        <span>{t.glassIntensity}</span>
        <AppearanceSelect compact={compact} label={t.glassIntensity} value={glass} onValueChange={(value) => setChoice(GLASS_STORAGE_KEY, value)} items={[
          { value: "full", label: t.glassFull },
          { value: "balanced", label: t.glassBalanced },
          { value: "reduced", label: t.glassReduced },
        ]} />
      </div>
    </div>
  );
}
