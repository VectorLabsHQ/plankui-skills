#!/usr/bin/env node
// Turn a brand colour and fonts into a PlankUI theme block for tokens.css, with contrast checks.
//
//   node brand-theme.mjs --accent "#0F766E" [--name brand] [--display "Fraunces"] [--body "Inter"]
//                        [--radius 1] [--tint 0.012] [--style soft]
//
// Prints CSS to paste at the end of tokens.css (or a file imported after it) and a contrast report.
// Exit code 1 if a pair fails WCAG AA and could not be fixed.
import { hexToRgb, rgbToOklch, oklchToHex, contrast } from "./color.mjs";

const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, a, i, all) => (a.startsWith("--") ? [...acc, [a.slice(2), all[i + 1]]] : acc), []),
);
if (!args.accent) {
  console.log('Usage: node brand-theme.mjs --accent "#hex" [--name brand] [--display "Font"] [--body "Font"] [--radius 1] [--tint 0.012] [--style soft]');
  process.exit(1);
}
const name = (args.name || "brand").toLowerCase().replace(/[^a-z0-9-]/g, "-");
const { l, c, h } = rgbToOklch(hexToRgb(args.accent));
const H = +h.toFixed(1), C = +c.toFixed(3);
const tint = args.tint === undefined ? 0 : +args.tint;
const radius = args.radius === undefined ? null : +args.radius;
const pct = (x) => `${+(x * 100).toFixed(1)}%`;
const hex = (L, Cc = 0, Hh = H) => oklchToHex({ l: L, c: Cc, h: Hh });

// Light and dark palettes PlankUI uses, optionally tinted towards the brand hue.
const light = { paper: [1, 0], "paper-2": [0.97, 1], "paper-3": [0.922, 1.4], ink: [0.145, 1.6], "ink-2": [0.37, 1.6], muted: [0.52, 1.8], rule: [0.922, 1.2], "rule-2": [0.87, 1.4], "field-edge": [0.665, 1.8] };
const dark = { paper: [0.13, 1], "paper-2": [0.18, 1.3], "paper-3": [0.235, 1.6], ink: [0.97, 0.8], "ink-2": [0.85, 1.2], muted: [0.67, 1.6], rule: [0.245, 1.4], "rule-2": [0.315, 1.8], "field-edge": [0.48, 2] };
const block = (pal) => Object.entries(pal).map(([k, [L, f]]) => `  --${k}: oklch(${pct(L)} ${+(tint * f).toFixed(4)} ${H});`).join("\n");

// Accent: keep the brand colour exactly; pick the text colour on it that passes AA.
const accentHex = oklchToHex({ l, c, h });
const darkInk = { l: 0.2, c: Math.min(0.04, c), h };
let inkOverride = null;
const onWhite = contrast(accentHex, "#ffffff");
const onDark = contrast(accentHex, oklchToHex(darkInk));
if (onWhite < 4.5 && onDark > onWhite) inkOverride = `oklch(20% ${+darkInk.c.toFixed(3)} ${H})`;
const inkHex = inkOverride ? oklchToHex(darkInk) : "#ffffff";

// Focus ring is oklch(l + focus-d): PlankUI uses 0% in light and 12% in dark. Darken it in light
// mode for pale brands (as the amber accent does) until it reaches 3:1 on paper.
let focusD = 0;
while (focusD > -0.5 && contrast(oklchToHex({ l: l + focusD, c, h }), "#ffffff") < 3) focusD -= 0.01;
const focusDark = 0.12;

const fonts = [];
if (args.display) fonts.push(`  --ff-display: "${args.display}", ui-sans-serif, system-ui, sans-serif;`);
if (args.body) fonts.push(`  --ff-body: "${args.body}", ui-sans-serif, system-ui, sans-serif;`);

const css = `/* ${name}: brand theme made by plankui-theme from ${args.accent}. Use <html data-theme="${name}"${args.style ? ` data-style="${args.style}"` : ""}>. */
[data-theme="${name}"] {
  --h: ${H}; --c: ${C}; --l: ${pct(l)};
${radius !== null ? `  --radius-factor: ${radius};\n` : ""}${fonts.join("\n")}${fonts.length ? "\n" : ""}  --accent-ink-override: ${inkOverride ?? "initial"};
${focusD ? `  --focus-d: ${pct(focusD)};\n` : ""}${tint ? block(light) + "\n" : ""}}
${tint || focusD ? `.dark[data-theme="${name}"], .dark [data-theme="${name}"] {\n${focusD ? `  --focus-d: ${pct(focusDark)};\n` : ""}${tint ? block(dark) + "\n" : ""}}\n` : ""}`;

// Contrast report on the colours the theme actually produces.
const paperL = tint ? hex(1, 0) : "#ffffff";
const paperD = tint ? hex(0.13, tint) : "#000000";
const washInkL = hex(0.45, c), washL = hex(0.965, c * 0.16);
const pairs = [
  ["Button text on accent", inkHex, accentHex, 4.5],
  ["Accent as text on paper (light)", accentHex, paperL, 4.5],
  ["Accent as text on paper (dark)", accentHex, paperD, 4.5],
  ["Badge text on accent wash", washInkL, washL, 4.5],
  ["Focus ring on paper (light)", oklchToHex({ l: l + focusD, c, h }), paperL, 3],
  ["Focus ring on paper (dark)", oklchToHex({ l: Math.min(1, l + focusDark), c, h }), paperD, 3],
];
let fail = 0;
const lines = pairs.map(([label, fg, bg, min]) => {
  const r = contrast(fg, bg);
  const ok = r >= min;
  // Accent as body text is optional (links can use text-accent-wash-ink), so only warn.
  const level = ok ? "PASS" : label.startsWith("Accent as text") ? "WARN" : "FAIL";
  if (level === "FAIL") fail++;
  return `${level} ${label}: ${r.toFixed(2)}:1 (needs ${min}) ${fg} on ${bg}`;
});

console.log(css);
console.log("/* Contrast");
for (const l of lines) console.log(`   ${l}`);
if (inkOverride) console.log("   Note: white text failed on this accent, so buttons use dark text (--accent-ink-override).");
console.log("*/");
process.exit(fail ? 1 : 0);
