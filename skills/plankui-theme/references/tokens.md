# PlankUI tokens (from tokens.css)

`tokens.css` has six parts. Read the project's copy; this is a map, not a substitute.

1. **Knobs** on `:root`: `--h`, `--c`, `--l` (accent hue, chroma, lightness in OKLCH), `--radius-factor`, `--ff-display`, `--ff-body`, `--ff-code`, `--display-weight`, `--display-tracking`, `--ease-out`, `--dur-micro`, `--dur-short`.
2. **Palette** on `:root` (light) and `.dark`: `--paper`, `--paper-2`, `--paper-3` (surfaces), `--ink`, `--ink-2`, `--muted` (text), `--rule`, `--rule-2`, `--field-edge` (lines), status colours `--danger`, `--success`, `--warning` with `-wash` and `-wash-ink` pairs, `--overlay`, the graphite set for dark panels, and `--wash-l`, `--wash-c`, `--wash-ink-l`, `--hover-d`, `--focus-d`, which tune the accent formulas per mode.
3. **Themes**: `[data-theme="x"]` sets knobs, fonts and tinted palette; `.dark[data-theme="x"]` the dark palette.
4. **Accent formulas** (recomputed on `:root, .dark, [data-theme], [data-accent]`):
   - `--accent: oklch(var(--l) var(--c) var(--h))`
   - `--accent-hover`: lightness + `--hover-d`
   - `--accent-edge`: lightness − 16%, chroma × 0.85 (the keycap bottom edge)
   - `--accent-ink: var(--accent-ink-override, white)`: text on accent
   - `--accent-wash`, `--accent-wash-ink`: tinted background and its readable text
   - `--accent-2`: a lighter companion
   - `--focus`, `--ring`: lightness + `--focus-d`
5. **Accent presets**: `[data-accent="blue|vermilion|violet|emerald|rose|amber|mono"]` override the theme's accent.
6. **Component styles**: `[data-style="soft|flat|glass|keycap|brutal"]` change shells, shadows and button faces.

`styles.css` maps these to Tailwind (`bg-paper`, `text-ink`, `bg-accent`, `text-accent-ink`, `border-rule`, `font-display`, `font-sans`, `font-mono`, …) and the radii: `--radius-sm` 6 px, `--radius-input` 10 px, `--radius-card` 12 px, `--radius-tile` 16 px, `--radius-panel` 18 px, `--radius-shell` 22 px, `--radius-frame` 28 px, each × `--radius-factor`. `h1`–`h4` use `--ff-display`, `--display-weight` and `--display-tracking`.

A custom theme therefore only needs: the three accent knobs, `--accent-ink-override` when white text fails on the accent, optional `--focus-d` for pale accents, optional fonts, weight, tracking and radius, and optional tinted palette for light and dark.
