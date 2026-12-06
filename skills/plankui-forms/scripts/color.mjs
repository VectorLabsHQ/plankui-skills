// OKLCH <-> sRGB hex, WCAG contrast, and a small resolver for PlankUI's tokens.css.
// Pure functions, no dependencies. Self-check: `node color.mjs`.

const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const gam = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

export function hexToRgb(hex) {
  let h = hex.replace("#", "").trim();
  if (h.length === 3) h = [...h].map((c) => c + c).join("");
  if (!/^[0-9a-f]{6}$/i.test(h)) throw new Error(`Not a hex colour: ${hex}`);
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
}

export function rgbToHex(rgb) {
  return "#" + rgb.map((c) => Math.round(Math.min(1, Math.max(0, c)) * 255).toString(16).padStart(2, "0")).join("");
}

/** [r,g,b] 0..1 -> { l: 0..1, c, h: degrees } */
export function rgbToOklch([r, g, b]) {
  [r, g, b] = [r, g, b].map(lin);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const h = (Math.atan2(B, A) * 180) / Math.PI;
  return { l: L, c: Math.hypot(A, B), h: (h + 360) % 360 };
}

/** OKLCH -> [r,g,b] 0..1, chroma reduced until it fits sRGB. */
export function oklchToRgb({ l, c, h }) {
  for (let k = c; k >= 0; k -= 0.002) {
    const a = k * Math.cos((h * Math.PI) / 180), b = k * Math.sin((h * Math.PI) / 180);
    const L = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
    const M = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
    const S = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
    const rgb = [
      4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S,
      -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S,
      -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S,
    ];
    if (rgb.every((v) => v >= -1e-4 && v <= 1 + 1e-4) || k < 0.002) return rgb.map(gam);
  }
}

export const oklchToHex = (o) => rgbToHex(oklchToRgb(o));

export function contrast(hexA, hexB) {
  const Y = (hex) => { const [r, g, b] = hexToRgb(hex).map(lin); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const [a, b] = [Y(hexA), Y(hexB)].sort((x, y) => y - x);
  return (a + 0.05) / (b + 0.05);
}

/** Parse "oklch(55% 0.22 262)" or "oklch(0.55 0.22 262 / 0.4)" (alpha ignored). */
export function parseOklch(str) {
  const m = /oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)/.exec(str);
  if (!m) return null;
  return { l: m[2] ? +m[1] / 100 : +m[1], c: +m[3], h: +m[4] };
}

/**
 * Resolve PlankUI tokens to hex for one theme and mode, so they can be used where CSS variables
 * don't work (email clients). Reads :root, .dark and [data-theme="x"] blocks of tokens.css.
 */
export function resolveTokens(css, { theme, dark = false } = {}) {
  css = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const vars = {};
  const take = (selectorTest) => {
    for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      const sels = m[1].split(",").map((s) => s.trim());
      if (!sels.some(selectorTest)) continue;
      for (const d of m[2].matchAll(/(--[\w-]+)\s*:\s*([^;]+)(?:;|$)/g)) vars[d[1]] = d[2].trim();
    }
  };
  take((s) => s === ":root");
  if (dark) take((s) => s === ".dark");
  if (theme) take((s) => s === `[data-theme="${theme}"]`);
  if (theme && dark) take((s) => s === `.dark[data-theme="${theme}"]`);
  const resolve = (v, depth = 0) => {
    if (depth > 20) return v;
    v = v.replace(/var\((--[\w-]+)(?:\s*,\s*([^()]*(?:\([^()]*\))?[^()]*))?\)/g, (_, name, fb) => {
      const val = vars[name];
      return val && val !== "initial" ? resolve(val, depth + 1) : fb ? resolve(fb.trim(), depth + 1) : "";
    });
    // calc(55% + -5%) or calc(0.22 * 0.85)
    return v.replace(/calc\(([^()]+)\)/g, (_, expr) => {
      const pct = expr.includes("%");
      const math = expr.replace(/%/g, "");
      // Only plain arithmetic is evaluated; anything else (relative colours) is left unresolved.
      if (!/^[\d.\s+\-*/]+$/.test(math)) return `calc(${expr})`;
      const n = Function(`"use strict";return (${math.replace(/\+\s*-/g, "- ")})`)();
      return pct ? `${n}%` : String(n);
    });
  };
  const out = {};
  for (const name of Object.keys(vars)) {
    const o = parseOklch(resolve(vars[name]));
    if (o) out[name.slice(2)] = oklchToHex(o);
  }
  return out;
}

if (process.argv[1] && import.meta.url === (await import("node:url")).pathToFileURL(process.argv[1]).href) {
  const assert = (await import("node:assert")).strict;
  const o = rgbToOklch(hexToRgb("#2f6bff"));
  assert.equal(oklchToHex(o), "#2f6bff");
  assert.equal(oklchToHex({ l: 1, c: 0, h: 0 }), "#ffffff");
  assert.ok(Math.abs(contrast("#000000", "#ffffff") - 21) < 0.01);
  const css = `:root{--h:262;--c:0.22;--l:55%;--hover-d:-5%;--paper:oklch(100% 0 0)}
    :root,[data-theme]{--accent:oklch(var(--l) var(--c) var(--h));--accent-hover:oklch(calc(var(--l) + var(--hover-d)) var(--c) var(--h));--accent-ink:var(--accent-ink-override, oklch(100% 0 0))}
    [data-theme="x"]{--h:48;--accent-ink-override:oklch(20% 0.04 50)}`;
  const t = resolveTokens(css, { theme: "x" });
  assert.equal(t.paper, "#ffffff");
  assert.equal(t.accent, oklchToHex({ l: 0.55, c: 0.22, h: 48 }));
  assert.equal(t["accent-hover"], oklchToHex({ l: 0.5, c: 0.22, h: 48 }));
  assert.equal(t["accent-ink"], oklchToHex({ l: 0.2, c: 0.04, h: 50 }));
  console.log("color.mjs: ok");
}
