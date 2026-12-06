---
name: plankui-theme
description: Apply a brand palette and typography to PlankUI's design tokens, as a custom data-theme with accent, tinted neutrals, fonts, radius and component style, checked for WCAG contrast in light and dark mode. Use when the user wants PlankUI in their brand colours or fonts, a custom PlankUI theme, a different accent, dark mode tuning, or asks to restyle PlankUI components to match a brand.
license: MIT
---

# PlankUI theme

Make PlankUI look like the brand by changing tokens, never component code.

Read `references/basics.md` first. `references/tokens.md` explains which knobs exist and what each one drives.

## Method

1. **Collect the brand.** Primary brand colour (hex), any secondary colour, display and body fonts (and where they are licensed from), corner feel (sharp, default, round), and a component style if the user has one in mind (`soft`, `flat`, `glass`, `keycap`, `brutal`). If they only have a logo, ask for the hex rather than guessing from an image.

2. **Read the real tokens.** Open the project's `tokens.css` (from `npx plankui@latest init`) or run `node scripts/plankui.mjs theming` and `setup`. Check `references/tokens.md` against the file: if the file has knobs the reference doesn't list, the file wins.

3. **Pick the nearest built-in first.** If a built-in theme (`volt`, `ember`, `grove`, `nebula`, `terminal`, `candy`) plus an accent (`data-accent`) is close enough, use attributes and stop. Otherwise make a custom theme.

4. **Generate the theme block.**

   ```bash
   node scripts/brand-theme.mjs --accent "#0F766E" --name acme --display "Fraunces" --body "Inter" --radius 0.75 --tint 0.012 --style flat
   ```

   - `--accent` sets `--h --c --l` so `--accent` is the exact brand colour; the script picks `--accent-ink-override` (text on accent buttons) and, for pale brands, `--focus-d` so the focus ring reaches 3:1.
   - `--tint` (0 to 0.02) tints paper, ink, muted and rules towards the brand hue in light and dark, like the built-in Ember and Grove themes. Leave it out for neutral greys.
   - `--radius` sets `--radius-factor` (0 square, 1 default, 1.5 round).
   - The script prints a contrast report and exits 1 if a required pair fails. A WARN on "accent as text" means links and accent text should use `text-accent-wash-ink`, not `text-accent`.

5. **Install it.**
   - Append the block to `tokens.css` (or a `brand.css` imported right after it in `styles.css`).
   - Set `<html data-theme="acme" data-style="flat">` in the root layout (Next.js: `src/app/layout.tsx`).
   - Fonts: Next.js `next/font/google` or `next/font/local` with `variable: "--font-brand-display"`, then point the theme at it: `--ff-display: var(--font-brand-display), ui-sans-serif, system-ui, sans-serif;`. Vite: self-host with `@font-face` and `font-display: swap`. Load only the weights used.
   - Secondary brand colour: use it sparingly as `--accent-2` (charts, highlights) in the same block; run it through the script on its own to check contrast.
   - Never edit `components/ui/*` to change colours or radii.

6. **Check.**
   - `node scripts/brand-theme.mjs …` exits 0.
   - `node scripts/check.mjs src/app src/components` (no raw colours crept into pages) and `npm run build`.
   - Look at a page with a primary and secondary button, an input with an error, a badge, an alert of each variant, a focused control and a chart, in light and dark (`class="dark"` on `<html>`). A free `templates` page or the plankui-dashboard skill's screen is a good test bed.

7. **Report** the theme block, where it was added, the contrast table, and any brand colour that had to change role (for example "yellow is too light for text, so links use the darker wash ink").

## Done means

- Brand colour, fonts and radius come from one `[data-theme]` block; no component file changed.
- Contrast script exits 0; build passes; light and dark were both looked at.
