import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { test } from "node:test";

const root = fileURLToPath(new URL("..", import.meta.url));
const css = readFileSync(`${root}/public/css/site.css`, "utf8");

function luminance(hex) {
  const channels = hex.match(/[a-f\d]{2}/gi).map((value) => {
    const channel = parseInt(value, 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });

  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrastRatio(foreground, background) {
  const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a);

  return (values[0] + 0.05) / (values[1] + 0.05);
}

function lightToken(name) {
  const match = css.match(
    new RegExp(`^\\s*--${name}:\\s*light-dark\\((#[a-f\\d]{6}),\\s*(#[a-f\\d]{6})\\)`, "im"),
  );

  assert.ok(match, `Missing or invalid light-dark token: --${name}`);
  return { light: match[1], dark: match[2] };
}

test("light-theme accent meets WCAG AA on page and tinted surfaces", () => {
  const accent = lightToken("accent");

  for (const background of ["#fbfdfb", "#f2faf4"]) {
    assert.ok(
      contrastRatio(accent.light, background) >= 4.5,
      `${accent.light} on ${background} fails WCAG AA`,
    );
  }

  assert.equal(accent.dark, "#4fc777");
});

test("light-theme brand meets WCAG AA with white button text", () => {
  const brand = lightToken("brand");

  assert.ok(
    contrastRatio("#ffffff", brand.light) >= 4.5,
    `White text on ${brand.light} fails WCAG AA`,
  );

  assert.equal(brand.dark, "#078a35");
});
