import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");

function palette(selector) {
  const start = css.indexOf(selector);
  assert.notEqual(start, -1, `Missing ${selector} palette`);
  const block = css.slice(start, css.indexOf("}", start));
  return Object.fromEntries([...block.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/gi)]
    .map(([, name, color]) => [name, color]));
}

function luminance(hex) {
  const [red, green, blue] = hex.slice(1).match(/../g)
    .map((value) => parseInt(value, 16) / 255)
    .map((value) => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
  return red * 0.2126 + green * 0.7152 + blue * 0.0722;
}

function contrast(a, b) {
  const levels = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (levels[0] + 0.05) / (levels[1] + 0.05);
}

test("both glass palettes keep primary, secondary, and action text at AA contrast", () => {
  for (const selector of [":root {", ':root[data-theme="light"] {']) {
    const colors = palette(selector);
    for (const background of ["bg", "panel"]) {
      for (const foreground of ["text", "muted"]) {
        assert.ok(contrast(colors[foreground], colors[background]) >= 4.5,
          `${selector} ${foreground} on ${background} is below 4.5:1`);
      }
    }
    assert.ok(contrast(colors["accent-on"], colors["accent-fill"]) >= 4.5,
      `${selector} action text is below 4.5:1`);
  }
});
