import assert from "node:assert/strict";
import test from "node:test";

import {
  GLASS_LEVELS,
  GLASS_STORAGE_KEY,
  resolvedTheme,
  savedChoice,
  THEMES,
  THEME_STORAGE_KEY,
  usesGlisse,
} from "../app/lib/theme.mjs";

test("theme selection follows system preference only in System mode", () => {
  assert.equal(resolvedTheme("system", true), "light");
  assert.equal(resolvedTheme("system", false), "dark");
  assert.equal(resolvedTheme("midnight", true), "dark");
  assert.equal(resolvedTheme("crystal", false), "light");
});

test("saved theme and intensity use safe defaults for absent or unsupported values", () => {
  const storage = { getItem: (key) => ({
    [THEME_STORAGE_KEY]: "crystal",
    [GLASS_STORAGE_KEY]: "full",
  })[key] };
  assert.equal(savedChoice(storage, THEME_STORAGE_KEY, THEMES, "system"), "crystal");
  assert.equal(savedChoice(storage, GLASS_STORAGE_KEY, GLASS_LEVELS, "balanced"), "full");
  assert.equal(savedChoice({ getItem: () => "unexpected" }, THEME_STORAGE_KEY, THEMES, "system"), "system");
  assert.equal(savedChoice(null, GLASS_STORAGE_KEY, GLASS_LEVELS, "balanced"), "balanced");
  assert.equal(savedChoice({ getItem: () => { throw Error("storage denied"); } }, THEME_STORAGE_KEY, THEMES, "system"), "system");
});

test("only Full intensity mounts refraction-capable Glisse decoration", () => {
  assert.equal(usesGlisse("full"), true);
  assert.equal(usesGlisse("balanced"), false);
  assert.equal(usesGlisse("reduced"), false);
});
