#!/usr/bin/env node
// Check UI built with PlankUI: free parts only, tokens not raw colours, accessibility basics,
// then the project's own type-check. Exit code 1 when anything FAILs.
//
//   node check.mjs <files or folders…>            TSX/JSX checks, then `npx tsc --noEmit`
//   node check.mjs --no-tsc <files…>              skip the type-check
//   node check.mjs --email <rendered .html files…> checks for rendered emails
//   node check.mjs --no-design <files…>           skip PlankUI's design rules (D1–D30)
//   node check.mjs --rules                        list the design rules
//
// Design rules live in references/rules.md of the plankui-design skill. A line can break one on
// purpose with a reason on it or the line above: // plankui-allow D4: brand guide asks for it
//
// Run it from the project root. Free component slugs come from the PlankUI MCP server
// (see plankui.mjs); set PLANKUI_FREE=/path/to/list.txt to use a saved list instead.
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, dirname, extname, basename } from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const email = argv.includes("--email");
const noTsc = argv.includes("--no-tsc");
const noDesign = argv.includes("--no-design");
const targets = argv.filter((a) => !a.startsWith("--"));

// PlankUI design rules: id → level and a one-line summary. Full rules: plankui-design/references/rules.md
const RULES = {
  D1: ["FAIL", "Colours only from tokens"],
  D2: ["FAIL", "Radii from the theme (rounded-input/card/panel/tile/pill/sm/full)"],
  D3: ["FAIL", "Fonts from the theme; no font classes on headings"],
  D4: ["FAIL", "No page-made gradients or gradient text"],
  D5: ["WARN", "Shadows from the theme (shadow-card/pop/key/field)"],
  D6: ["WARN", "No dark: colour overrides"],
  D7: ["WARN", "One primary Button per file"],
  D8: ["WARN", "At most six text sizes per file"],
  D9: ["FAIL", "No text under 12 px; no arbitrary text sizes (WARN)"],
  D10: ["WARN", "Muted text with text-muted/text-ink-2, not opacity"],
  D11: ["WARN", "Labels in sentence case, no tracked capitals"],
  D12: ["WARN", "No more than three text-center per file"],
  D13: ["FAIL", "No w-screen or 100vw"],
  D14: ["WARN", "min-h-dvh, not h-screen"],
  D15: ["WARN", "Spacing from the scale, not p-[13px]"],
  D16: ["WARN", "No Card inside a Card"],
  D17: ["WARN", "No z-[…] values"],
  D18: ["FAIL", "No transition-all"],
  D19: ["WARN", "No endless bounce/ping/pulse outside loading states"],
  D20: ["FAIL", "No placeholder text (Lorem ipsum, John Doe)"],
  D21: ["WARN", "No filler words (unlock, elevate, seamless…)"],
  D22: ["WARN", "No proof you weren't given (10,000+ teams, 99.9%, Trusted by)"],
  D23: ["FAIL", "No emoji as icons"],
  D24: ["WARN", "No exclamation marks in headings or buttons"],
  D25: ["WARN", "No href=\"#\""],
  D26: ["FAIL", "No raw <select>: use Select, NativeSelect or Combobox"],
  D27: ["FAIL", "Dropdown chevrons inset from the edge (right-3+, pr-9+)"],
  D28: ["WARN", "Dropdown menus from PlankUI parts, in their own surface"],
  D29: ["WARN", "Spacing in 4 px steps, no half steps (p-1.5)"],
  D30: ["WARN", "Spacing from 16 px up in 8 px steps (not p-5, gap-7)"],
};
if (argv.includes("--rules")) {
  for (const [id, [level, text]] of Object.entries(RULES)) console.log(`${id.padEnd(4)} ${level}  ${text}`);
  process.exit(0);
}
if (!targets.length) {
  console.log("Usage: node check.mjs [--no-tsc] [--no-design] [--email] [--rules] <files or folders…>");
  process.exit(1);
}

const results = [];
const report = (level, file, line, msg) => results.push({ level, file, line, msg });
const allowed = [];
const lineOf = (src, index) => src.slice(0, index).split("\n").length;

function walk(p, exts) {
  if (!existsSync(p)) { report("FAIL", p, 0, "Path does not exist."); return []; }
  if (statSync(p).isFile()) return [p];
  return readdirSync(p).flatMap((f) => (f === "node_modules" || f.startsWith(".") ? [] : walk(join(p, f), exts)))
    .filter((f) => exts.includes(extname(f)));
}

// ── Rendered email HTML ──
function checkEmail(file) {
  const src = readFileSync(file, "utf8");
  if (/var\(--/.test(src)) report("FAIL", file, 0, "CSS variables don't work in most email clients. Use the hex values from theme.ts.");
  if (/oklch\(/.test(src)) report("FAIL", file, 0, "oklch() colours don't render in Outlook and older clients. Use hex.");
  if (!/<html[^>]*\blang=/.test(src)) report("FAIL", file, 0, "Give <Html> a lang attribute.");
  for (const m of src.matchAll(/<img\b[^>]*>/g)) if (!/\balt=/.test(m[0])) report("FAIL", file, lineOf(src, m.index), "Image without alt text.");
  if (!/<title>[^<]+<\/title>/.test(src) && !/<div[^>]*data-skip-in-text/.test(src)) report("WARN", file, 0, "No preview text: add <Preview> so inboxes show a useful line.");
  if (/display:\s*(flex|grid)/.test(src)) report("WARN", file, 0, "flex/grid layout is ignored by Outlook. Use Row and Column.");
  const kb = Buffer.byteLength(src) / 1024;
  if (kb > 102) report("FAIL", file, 0, `${kb.toFixed(0)} KB: Gmail clips messages over 102 KB.`);
  for (const m of src.matchAll(/<a\b[^>]*>/g)) if (/href="(#|)"/.test(m[0]) || !/href=/.test(m[0])) report("WARN", file, lineOf(src, m.index), "Link without a real href.");
}

// ── TSX/JSX ──
function freeSlugs() {
  if (process.env.PLANKUI_FREE) return new Set(readFileSync(process.env.PLANKUI_FREE, "utf8").split(/\s+/).filter(Boolean));
  const out = execFileSync(process.execPath, [join(here, "plankui.mjs"), "free"], { encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] });
  return new Set(out.split(/\s+/).filter(Boolean));
}

const PALETTE = "red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|slate|gray|zinc|neutral|stone";
const RAW_COLOUR = new RegExp(`\\b(?:bg|text|border|ring|fill|stroke|from|via|to|outline|divide|shadow|decoration|accent|caret)-(?:(?:${PALETTE})-\\d{2,3}|\\[#[0-9a-fA-F]{3,8}\\]|\\[(?:rgb|hsl|oklch)\\()`, "g");
const CONTROLS = ["Input", "Textarea", "TextareaCounter", "PasswordInput", "NativeSelect", "NumberInput", "SearchField", "TagInput", "TimeField", "Combobox", "Checkbox", "Switch", "Slider"];

function checkTsx(file, free) {
  const src = readFileSync(file, "utf8");
  // Pro or missing parts
  for (const m of src.matchAll(/from\s+["']@\/components\/ui\/([\w-]+)["']/g)) {
    if (!free.has(m[1])) report("FAIL", file, lineOf(src, m.index), `"${m[1]}" is not a free PlankUI component. Build it from free parts and leave a "PlankUI Pro:" comment.`);
  }
  // Raw colours instead of tokens
  for (const m of src.matchAll(RAW_COLOUR)) rule("D1", file, src, m.index, `Raw colour class "${m[0]}". Use tokens: bg-paper, bg-card, text-ink, text-muted, border-rule, bg-accent, text-accent-ink, text-danger-wash-ink…`);
  for (const m of src.matchAll(/style=\{\{[^}]*#[0-9a-fA-F]{3,8}\b/g)) rule("D1", file, src, m.index, "Hex colour in a style prop. Use a token (var(--accent)) instead.");
  // Images
  for (const m of src.matchAll(/<(img|Image)\b(?![^>]*\balt=)[^>]*>/g)) report("FAIL", file, lineOf(src, m.index), `<${m[1]}> without alt (use alt="" for decoration).`);
  // Clickable non-buttons
  for (const m of src.matchAll(/<(div|span|li|td)\b[^>]*\bonClick=/g)) report("FAIL", file, lineOf(src, m.index), `onClick on <${m[1]}>: use Button or a link so keyboards can reach it.`);
  // Icon-only buttons
  for (const m of src.matchAll(/<Button\b[^>]*size=["']icon(?:-sm)?["'][^>]*>/g)) if (!/aria-label/.test(m[0])) report("FAIL", file, lineOf(src, m.index), "Icon-only Button without aria-label. Use IconButton with label.");
  for (const m of src.matchAll(/<IconButton\b(?![^>]*\blabel=)[^>]*>/g)) report("FAIL", file, lineOf(src, m.index), "IconButton needs a label.");
  // Form controls need a label: inside Field, or aria-label / aria-labelledby / id paired with a Label
  const usesField = /<Field\b/.test(src);
  for (const name of CONTROLS) {
    for (const m of src.matchAll(new RegExp(`<${name}\\b[^>]*>`, "g"))) {
      const tag = m[0];
      if (/aria-label|aria-labelledby/.test(tag)) continue;
      const before = src.slice(Math.max(0, m.index - 400), m.index);
      const inField = usesField && before.lastIndexOf("<Field") > before.lastIndexOf("</Field>");
      const id = /\bid=["']([^"']+)["']/.exec(tag)?.[1];
      if (inField || (id && new RegExp(`htmlFor=["']${id}["']`).test(src))) continue;
      report("FAIL", file, lineOf(src, m.index), `<${name}> has no label: wrap it in <Field label=…> or give it aria-label.`);
    }
  }
  // Raw form elements where a PlankUI part exists
  for (const m of src.matchAll(new RegExp(`<(input|${noDesign ? "select|" : ""}textarea|button)\\b`, "g"))) report("WARN", file, lineOf(src, m.index), `Raw <${m[1]}>: prefer the PlankUI component.`);
  // Headings on route files
  if (/^page\.[jt]sx$/.test(basename(file))) {
    const h1 = (src.match(/<h1\b/g) || []).length + (src.match(/<PageHeader\b/g) || []).length;
    if (h1 === 0) report("WARN", file, 0, "No <h1> on this page (PageHeader renders one).");
    if (h1 > 1) report("FAIL", file, 0, `${h1} top-level headings: keep one <h1> per page.`);
  }
  // Copied PlankUI parts in components/ui are library code: the design rules are for what's built with them.
  if (!noDesign && !/[\\/]components[\\/]ui[\\/]/.test(file)) checkDesign(file, src);
  // Placeholder-only labels
  for (const m of src.matchAll(/<Field\b[^>]*>/g)) if (!/label=/.test(m[0]) && !/aria-label/.test(src.slice(m.index, m.index + 300))) report("WARN", file, lineOf(src, m.index), "Field without a label.");
}


// ── Design rules (D1–D30) ──
// Report a rule unless the line or the one above carries `plankui-allow <id>`.
function rule(id, file, src, index, msg, level = RULES[id][0]) {
  const line = lineOf(src, index);
  const lines = src.split("\n");
  const near = `${lines[line - 2] ?? ""}\n${lines[line - 1] ?? ""}`;
  const allow = new RegExp(`plankui-allow\\s+[^\\n]*\\b${id}\\b[^\\n]*`).exec(near);
  if (allow) { allowed.push(`${id} ${file}:${line}  ${allow[0].replace(/\*\/\}?\s*$/, "").trim()}`); return; }
  report(level, file, line, `${id} ${msg}`);
}

const FILLER = /\b(unlock|elevate|seamless(?:ly)?|supercharge|revolutioni[sz]e|next-gen|cutting-edge|game-?changer|effortless(?:ly)?|world-class|unleash|empower)\b/gi;
const PROOF = /\b\d[\d,.]*\s*[kKmM]?\+\s*(?:users|customers|teams|companies|developers|businesses|downloads|creators)\b|\b99\.9+%|\btrusted by\b|★{3,}/gi;
const PLACEHOLDER = /\blorem ipsum\b|\byour (?:text|title|headline) here\b|\bjohn doe\b|\bjane doe\b|\bacme(?: inc| corp)?\b/gi;

function checkDesign(file, src) {
  // Classes only from className/class strings and cn()/cva() arguments are hard to isolate,
  // so class rules scan the whole file; copy rules scan JSX text and string literals without comments.
  const code = src.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, " ")).replace(/(^|[^:])\/\/[^\n]*/g, (c, p) => p + c.slice(p.length).replace(/[^\n]/g, " "));
  const scan = (re, id, msg, level) => { for (const m of code.matchAll(re)) rule(id, file, src, m.index, typeof msg === "function" ? msg(m) : msg, level); };

  scan(/\brounded(?:-[trbl]{1,2}|-[se]{1,2})?-(?:md|lg|xl|2xl|3xl|\[(?![^\]]*var\()[^\]]+\])/g, "D2", (m) => `"${m[0]}" ignores the theme's radius. Use rounded-input, rounded-card, rounded-panel, rounded-tile or rounded-pill.`);
  scan(/\bfont-\[[^\]]+\]/g, "D3", (m) => `"${m[0]}" hard-codes a font. Use font-display, font-sans or font-mono.`);
  scan(/<h[1-4]\b[^>]*className=["'{][^>]*\bfont-(?:sans|serif|mono|\[[^\]]+\])/g, "D3", "Font family on a heading: h1–h4 already get the theme's display font.", "WARN");
  scan(/\bbg-(?:gradient-to|linear|radial|conic)-[\w\[\]-]+|\bbg-clip-text\b|linear-gradient\(|radial-gradient\(/g, "D4", (m) => `"${m[0]}": no page-made gradients; the style's own surface finish carries the look.`);
  scan(/\bshadow-(?:sm|md|lg|xl|2xl|inner|\[[^\]]+\])(?![\w-])/g, "D5", (m) => `"${m[0]}" won't follow flat or brutal styles. Use shadow-card, shadow-pop, shadow-key or shadow-field.`);
  scan(/\bdark:(?:bg|text|border|ring|fill|stroke)-[\w\[\]/#.-]+/g, "D6", (m) => `"${m[0]}": tokens already switch in dark mode.`);

  // Primary Buttons repeating the same label (hero and closing call to action) are one action.
  const primaries = [...code.matchAll(/<Button\b([^>]*)>([\s\S]*?)<\/Button>/g)].filter((m) => !/\bvariant=/.test(m[1]) || /\bvariant=["']primary["']/.test(m[1]));
  const actions = new Set(primaries.map((m) => m[2].replace(/<[^>]*>|\{[^}]*\}/g, "").replace(/\s+/g, " ").trim().toLowerCase()));
  if (actions.size > 1) rule("D7", file, src, primaries[1].index, `${actions.size} different primary actions in this file (${[...actions].map((a) => `"${a}"`).join(", ")}). Keep one; make the others secondary, outline, ghost or link.`);

  // Responsive steps (md:text-6xl) are the same element growing, so only unprefixed sizes count.
  const sizes = new Set(code.match(/(?<![\w:-])text-(?:xs|sm|base|lg|xl|[2-9]xl|\[\d+(?:\.\d+)?(?:px|rem)\])(?![\w-])/g) || []);
  if (sizes.size > 6) rule("D8", file, src, 0, `${sizes.size} text sizes (${[...sizes].join(", ")}). Keep six or fewer.`);
  for (const m of code.matchAll(/\btext-\[(\d+(?:\.\d+)?)(px|rem)\]/g)) {
    const px = m[2] === "rem" ? +m[1] * 16 : +m[1];
    if (px < 12) rule("D9", file, src, m.index, `"${m[0]}" is under 12 px. Use text-xs or larger.`, "FAIL");
    else rule("D9", file, src, m.index, `"${m[0]}" skips the type scale.`, "WARN");
  }
  scan(/\btext-(?:ink|ink-2|muted)\/\d+\b|<(?:p|span|small)\b[^>]*className=["'{][^>]*\bopacity-[1-7]\d\b/g, "D10", "Muted with opacity. Use text-muted or text-ink-2, which are contrast-checked per theme.");
  scan(/\buppercase\b[^"'`]*\btracking-|\btracking-[\w\[\].-]+[^"'`]*\buppercase\b/g, "D11", "Tracked capitals. PlankUI labels are sentence case.");
  const centred = [...code.matchAll(/\btext-center\b/g)];
  if (centred.length > 3) rule("D12", file, src, centred[3].index, `${centred.length} text-center in this file. Centre the hero or an empty state; left-align the rest.`);

  scan(/\bw-screen\b|\b100vw\b/g, "D13", (m) => `"${m[0]}" causes horizontal scroll. Use w-full.`);
  scan(/\bh-screen\b|\bmin-h-screen\b/g, "D14", (m) => `"${m[0]}" cuts off under mobile browser bars. Use min-h-dvh.`);
  scan(/\b(?:-?(?:p|px|py|pt|pb|pl|pr|ps|pe|m|mx|my|mt|mb|ml|mr|ms|me|gap|gap-x|gap-y|space-x|space-y))-\[\d+(?:\.\d+)?px\]/g, "D15", (m) => `"${m[0]}" skips the spacing scale.`);

  for (const m of code.matchAll(/(?<![\w-])(?:p|px|py|pt|pb|pl|pr|ps|pe|m|mx|my|mt|mb|ml|mr|ms|me|gap|gap-x|gap-y|space-x|space-y)-(\d+(?:\.5)?)(?![\w.-])/g)) {
    const n = +m[1];
    // pr-9 is D27's room for a chevron.
    if (n % 1) rule("D29", file, src, m.index, `"${m[0]}" is off the 4 px grid. Use ${m[0].replace(/[\d.]+$/, Math.floor(n) || 1)} or ${m[0].replace(/[\d.]+$/, Math.ceil(n))}.`);
    else if (n >= 5 && n % 2 && m[0] !== "pr-9") rule("D30", file, src, m.index, `"${m[0]}" is between two steps. Use ${m[0].replace(/\d+$/, n - 1)} or ${m[0].replace(/\d+$/, n + 1)}.`);
  }

  let depth = 0;
  for (const m of code.matchAll(/<Card(?=[\s>])[^>]*?(\/?)>|<\/Card>/g)) {
    if (m[0].startsWith("</")) { depth = Math.max(0, depth - 1); continue; }
    if (depth > 0) rule("D16", file, src, m.index, "Card inside a Card. Use a Separator, a list or spacing inside the outer one.");
    if (m[1] !== "/") depth++;
  }
  scan(/\bz-\[\d+\]/g, "D17", (m) => `"${m[0]}" fights PlankUI's overlay stacking.`);
  scan(/\btransition-all\b/g, "D18", "transition-all animates layout too. Name the properties: transition-colors, transition-transform, transition-opacity.");
  for (const m of code.matchAll(/\banimate-(?:bounce|ping|pulse)\b/g)) {
    const around = code.slice(Math.max(0, m.index - 300), m.index + 50);
    if (!/skeleton|loading|pending|isLoading|Spinner/i.test(around)) rule("D19", file, src, m.index, `"${m[0]}" never stops. Keep endless motion for loading states.`);
  }

  // Copy: JSX text and string literals
  const texts = [...code.matchAll(/>([^<>{}]+)</g), ...code.matchAll(/(["'`])((?:(?!\1)[^\\\n]|\\.){3,})\1/g)]
    .map((m) => ({ index: m.index, text: m[2] ?? m[1] }))
    .filter((t) => /[A-Za-z]{3}/.test(t.text));
  for (const t of texts) {
    for (const m of t.text.matchAll(PLACEHOLDER)) rule("D20", file, src, t.index, `Placeholder text "${m[0]}". Write the real copy or leave a marked placeholder comment.`);
    for (const m of t.text.matchAll(FILLER)) rule("D21", file, src, t.index, `Filler word "${m[0]}". Say what the product does.`);
    for (const m of t.text.matchAll(PROOF)) rule("D22", file, src, t.index, `"${m[0].trim()}": keep only numbers and proof the user gave you.`);
  }
  for (const m of code.matchAll(/>[^<>{}]*?(\p{Emoji_Presentation})/gu)) rule("D23", file, src, m.index, `Emoji "${m[1]}" as an icon. Use @plankui/icons.`);
  for (const m of code.matchAll(/(["'`])[^"'`\n]*?(\p{Emoji_Presentation})[^"'`\n]*\1/gu)) if (!/^\s*import/.test(code.slice(code.lastIndexOf("\n", m.index) + 1, m.index))) rule("D23", file, src, m.index, `Emoji "${m[2]}" as an icon. Use @plankui/icons.`);
  scan(/<(h[1-6]|Button)\b[^>]*>[^<{]*!(?=[\s<])/g, "D24", (m) => `Exclamation mark in a ${m[1] === "Button" ? "button" : "heading"}.`);
  // Dropdowns: the browser's select draws its arrow against the edge and its menu in the OS look.
  scan(/<select\b/g, "D26", "Raw <select>: its arrow hugs the edge and its menu ignores the theme. Use Select (menu in the app's style), NativeSelect (inset chevron) or Combobox.");
  const pad = (v) => (v.startsWith("[") ? parseFloat(v.slice(1)) / 4 : parseFloat(v));
  for (const m of code.matchAll(/\bappearance-none\b[^"'`]*|[^"'`]*\bappearance-none\b/g)) {
    // Padding may sit in another string of the same cn() call, so look a little around it.
    const near = code.slice(Math.max(0, m.index - 300), m.index + m[0].length + 300);
    const pr = /\b(?:pr|pe|px)-(\[\d+(?:\.\d+)?px\]|\d+(?:\.\d+)?)\b/.exec(m[0]) || /\b(?:pr|pe)-(\[\d+(?:\.\d+)?px\]|\d+(?:\.\d+)?)\b/.exec(near);
    if (!pr || pad(pr[1]) < 9) rule("D27", file, src, m.index, `appearance-none control with ${pr ? `"${pr[0]}"` : "no right padding"}: leave room for the chevron (pr-10), or use NativeSelect.`);
  }
  // Chevron icons, and text arrows (▼ ▾ ⌄ ˅) in an absolutely placed element.
  for (const m of code.matchAll(/<Chevron\w*Icon\b[^>]*className=["'{`][^>]*>|<\w+\b[^>]*className=["'{`][^>]*>\s*[▼▾⌄˅∨](?=\s*<)/g)) {
    const right = /\b(?:right|end)-(\[\d+(?:\.\d+)?px\]|\d+(?:\.\d+)?)\b/.exec(m[0]);
    if (right && /\babsolute\b/.test(m[0]) && pad(right[1]) < 3) rule("D27", file, src, m.index, `Chevron at "${right[0]}" sits on the edge. Inset it 12–14 px: right-3 or right-3.5.`);
  }
  scan(/<(?:ul|div)\b[^>]*\brole=["'](?:listbox|menu)["']/g, "D28", "Hand-built dropdown. Use Select, DropdownMenu or Combobox so it opens, scrolls and looks like the rest of the app.");
  scan(/<(?:SelectContent|DropdownMenuContent|PopoverContent|ComboboxContent)\b[^>]*className=["'{`][^"'`}]*\b(?:bg|rounded|shadow|border)-[\w\[\]-]+/g, "D28", "Restyled dropdown surface. Keep the part's own background, radius and shadow so it matches every other menu.");
  scan(/\bhref=(["'])#\1/g, "D25", 'href="#" goes nowhere. Use a real route, or a Button for actions.');
}

const files = targets.flatMap((t) => walk(t, email ? [".html"] : [".tsx", ".jsx"]));
if (!files.length) report("FAIL", targets.join(" "), 0, `No ${email ? ".html" : ".tsx/.jsx"} files found to check.`);
if (email) files.forEach(checkEmail);
else if (files.length) {
  const free = freeSlugs();
  if (free.size < 50) { console.error("Could not read the free component list from the PlankUI MCP server."); process.exit(1); }
  for (const f of files) checkTsx(f, free);
}

let tscOk = true;
if (!email && !noTsc && existsSync("tsconfig.json")) {
  const r = spawnSync("npx", ["tsc", "--noEmit", "-p", "."], { encoding: "utf8", shell: process.platform === "win32" });
  tscOk = r.status === 0;
  if (!tscOk) report("FAIL", "tsc", 0, (r.stdout + r.stderr).trim().split("\n").slice(0, 20).join("\n"));
}

for (const a of allowed) console.log(`ALLOW ${a}`);
for (const r of results) console.log(`${r.level} ${r.file}${r.line ? `:${r.line}` : ""}  ${r.msg}`);
const fails = results.filter((r) => r.level === "FAIL").length;
const warns = results.filter((r) => r.level === "WARN").length;
console.log(`\n${fails} FAIL, ${warns} WARN${allowed.length ? `, ${allowed.length} allowed` : ""}${!email && !noTsc ? `, tsc ${tscOk ? "passed" : "failed"}` : ""}`);
process.exit(fails ? 1 : 0);
