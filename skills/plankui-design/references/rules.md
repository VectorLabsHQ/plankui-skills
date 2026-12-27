# PlankUI design rules

Each rule has an id. `check.mjs` reports it as `FAIL` (always wrong in PlankUI) or `WARN` (usually wrong; fix it or allow it with a reason). Rules marked *by eye* have no script check: read them against the screen.

To keep a line that breaks a rule on purpose, put the reason on it or on the line above:

```tsx
{/* plankui-allow D4: the client's brand guide asks for this gradient */}
```

## Theme

The theme is the user's choice. Everything on the page must follow `data-theme`, `data-style`, `data-accent` and dark mode, or switching them breaks the page.

| Id | Level | Rule | Why |
|---|---|---|---|
| D1 | FAIL | Colours only from tokens: `bg-paper`, `bg-card`, `text-ink`, `text-muted`, `border-rule`, `bg-accent`, `text-accent-wash-ink`… Never `bg-blue-500`, `#hex` or `rgb()`. | Raw colours don't change with theme or dark mode. |
| D2 | FAIL | Radii from the theme: `rounded-input`, `rounded-card`, `rounded-panel`, `rounded-tile`, `rounded-pill`, `rounded-sm`, `rounded-full`. Not `rounded-lg`, `rounded-2xl` or `rounded-[14px]`. | Each style (soft, flat, brutal…) sets its own radius scale; generic radii ignore it. |
| D3 | FAIL | Fonts from the theme: `font-display`, `font-sans`, `font-mono`. No `font-['Inter']`, no font classes on `h1`–`h4` (they already get the display font). | Themes pair fonts; a hard-coded family breaks the pairing. |
| D4 | FAIL | No gradients made on the page (`bg-linear-*`, `bg-gradient-to-*`, `from-*`, gradient text with `bg-clip-text`). | PlankUI styles carry their own surface finish (glass, keycap). A page-level gradient fights it, and reads as a template. |
| D5 | WARN | Shadows from the theme: `shadow-card`, `shadow-pop`, `shadow-key`, `shadow-field`. Not `shadow-xl`, `shadow-2xl` or `shadow-[…]`. | The flat and brutal styles turn shadows off or hard; generic shadows don't follow. |
| D6 | WARN | No `dark:` colour overrides. | Tokens already switch in dark mode; an override hides a missing token. |

## Hierarchy

| Id | Level | Rule | Why |
|---|---|---|---|
| D7 | WARN | One primary action per file: primary `Button`s (no `variant`, or `variant="primary"`) all say the same thing, like the hero and closing "Start free". Others are `secondary`, `outline`, `ghost` or `link`. | Two primaries means the screen hasn't decided what it is for. |
| D8 | WARN | At most six text sizes per file (responsive steps like `md:text-6xl` don't count). | More sizes than that is noise; PlankUI parts use `text-xs`, `text-sm`, `text-base`, and headings carry their own. |
| D9 | FAIL / WARN | No text under 12 px (`text-[10px]` fails); other `text-[…]` sizes warn. | Below 12 px is unreadable for many people; arbitrary sizes skip the scale. |
| D10 | WARN | Muted text uses `text-muted` or `text-ink-2`, not `opacity-*` or `text-ink/50`. | The muted tokens are contrast-checked per theme; opacity isn't. |
| D11 | WARN | Labels in sentence case. No `uppercase` with `tracking-*`. | PlankUI labels, badges and table heads are sentence case; tracked capitals are a template habit. |
| D12 | WARN | No more than three `text-center` per file. | Centred everything has no reading line. Centre a hero or an empty state; left-align the rest. |
| — | *by eye* | One idea per section, each with its own `h2`. A section that needs a paragraph to explain its layout has too much in it. | |

## Layout

| Id | Level | Rule | Why |
|---|---|---|---|
| D13 | FAIL | No `w-screen` or `100vw`. | They include the scrollbar and cause horizontal scroll. Use `w-full`. |
| D14 | WARN | `min-h-dvh`, not `h-screen`. | `h-screen` cuts content off under mobile browser bars. |
| D15 | WARN | Spacing from the scale (`p-4`, `gap-6`), not `p-[13px]`. | The 4 px scale keeps rhythm; one-off values drift. |
| D16 | WARN | No `Card` inside a `Card`. | Boxes in boxes double borders and padding. Use a `Separator`, a list or plain spacing inside. |
| D17 | WARN | No `z-[…]` values. | PlankUI overlays (dialog, popover, toast) set their own stacking; big z-index values break them. |
| — | *by eye* | Content width `max-w-6xl` for pages, about 65 characters for reading text. | |

## Space, corners and depth

These decide whether a screen looks built or assembled. The script checks the first two; hold the rest against the rendered screen, in light and dark.

| Id | Level | Rule | Why |
|---|---|---|---|
| D29 | WARN | Spacing in steps of 4 px: `p-1`, `gap-2`, `p-3`. No half steps (`p-1.5`, `gap-0.5`). | One small unit lines up edges between parts that never met. |
| D30 | WARN | From 16 px up, spacing in steps of 8 px: `p-4`, `p-6`, `gap-8`, `py-12`. Not `p-5`, `gap-7` or `py-9`. | Fewer, clearer steps: a gap reads as "same group" or "new group", never as in between. |
| D31 | *by eye* | Corners share a centre: inner radius = outer radius − the padding between them, and never larger than the outer one. A panel at 18 px with `p-2` holds `rounded-input` (10 px). Once the padding is larger than the outer radius, the inner corner is free. | Equal radii at different depths leave a fat corner. |
| D32 | *by eye* | Three layers at most: page, surface, raised item. A fourth becomes a divider or plain spacing. | Every extra box adds an edge to read and padding to lose. |
| D33 | *by eye* | Raised things look raised. In light, a lighter surface with the theme's shadow; in dark, a lighter surface than the one below it. A selected tab or thumb is never darker than its track in dark. | Shadows barely show on dark grounds, so lightness carries the height. |
| D34 | *by eye* | Colour at about 60 : 30 : 10: ground (`bg-paper`), second surface with text and lines, then accent. Charts and pictures may go past it. | Accent works because it is rare. |

## Reading and using (*by eye*)

| Id | Rule | Why |
|---|---|---|
| D35 | Controls in one row share one size, and a pill is half its height in radius. Work screens are dense (`size="sm"`, `gap-2` to `gap-4`); reading and marketing screens are open (`gap-6` and up). | Density follows the job, not the page's empty space. |
| D36 | Colour says something once. Green, amber and red are for state, always with a word or an icon beside them; accent is for things you can press. | People who can't tell the colours apart still need the state, and coloured text that isn't a link gets clicked. |
| D37 | Show the next step, fold the rest. Long forms go in steps with a visible count; rare options sit behind "Advanced", a menu or a `Collapsible`. | Fewer choices at once are answered faster. |
| D38 | Every action answers within a moment: pressed, working, done or failed. Work longer than a second shows progress; something that can't be undone asks first or offers Undo. | Silence gets a second click. |

## Dropdowns

A dropdown is the control people notice when it's off: an arrow jammed against the border, or a menu that opens in the operating system's grey instead of the app's look.

| Id | Level | Rule | Why |
|---|---|---|---|
| D26 | FAIL | No raw `<select>`. Use `Select` (its menu opens in the theme's surface, radius and shadow), `NativeSelect` (the phone's own picker, with a custom chevron) or `Combobox` (long lists, search). | The browser draws its arrow against the edge and its menu in the OS style, so it never matches the rest of the app. |
| D27 | FAIL | Chevrons sit 12–14 px in from the right edge (`right-3` or `right-3.5`), and the control leaves room for them (`pr-9` or `pr-10`). Any `appearance-none` control needs that padding. | An arrow touching the border looks broken, and text runs under it. `NativeSelect` already does this. |
| D28 | WARN | Menus come from `Select`, `DropdownMenu`, `Combobox` or `Popover`, not a hand-built `role="listbox"`; don't restyle their content's background, radius, shadow or border. | Every menu in the app should open, scroll, take focus and look the same. |
| — | *by eye* | Open each dropdown in light and dark: the trigger matches the other fields (height, radius, border), the chevron has room, the menu lines up with the trigger and the selected item shows a check. | |

## Motion

| Id | Level | Rule | Why |
|---|---|---|---|
| D18 | FAIL | No `transition-all`. | It animates layout and colour together and janks; name the properties (`transition-colors`, `transition-transform`). |
| D19 | WARN | No `animate-bounce`, `animate-ping` or `animate-pulse` outside loading states. | Motion that never stops pulls the eye from the content. `Skeleton` and `Spinner` already animate. |
| — | *by eye* | Every animation you add has a `motion-reduce:` fallback. | |

## Content

| Id | Level | Rule | Why |
|---|---|---|---|
| D20 | FAIL | No placeholder text (`Lorem ipsum`, `Your text here`, `John Doe`). | It ships. Write the real copy or a marked placeholder comment. |
| D21 | WARN | No filler words: unlock, elevate, seamless, supercharge, revolutionize, next-gen, cutting-edge, game-changer, effortless, world-class, unleash, empower. | They say nothing about the product. Say what it does. |
| D22 | WARN | No proof you weren't given: "10,000+ teams", "99.9% uptime", "Trusted by…", star ratings. | Invented numbers and logos are false claims. Keep only what the user supplied. |
| D23 | FAIL | No emoji as icons. | Use `@plankui/icons`; emoji render differently on every system and can't take the theme's colour. |
| D24 | WARN | No exclamation marks in headings or buttons. | Calm, specific copy reads as confident. |
| D25 | WARN | No `href="#"`. | A link that goes nowhere is a dead end for keyboard and screen reader users. Use a real route, or a Button. |
| — | *by eye* | Buttons say what happens: "Create invoice", not "Submit" or "Click here". | |

## States (*by eye*)

- Every list, table and chart has an empty state (`EmptyState`) that says what goes there and how to add the first one.
- Every fetch has a loading state (`Skeleton` shaped like the content) and an error state with a retry.
- Long names truncate with a tooltip or wrap; numbers use tabular figures (`tabular-nums`).
- Destructive actions use `variant="danger"` and a confirm `AlertDialog` that names the thing being deleted.
