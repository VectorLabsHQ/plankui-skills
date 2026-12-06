# Landing sections from free PlankUI parts

Slugs below are free registry components (check with `node scripts/plankui.mjs list`; read props with `usage <slug>`). "Pro" lists the paid part that would fit, which you must not import.

| Section | Free parts | Notes | Pro alternative |
|---|---|---|---|
| Skip link | `skip-link` | First element in `<body>`, targets `<main id="main">`. | |
| Header | `button`, `theme-toggle`, `dropdown-menu` (mobile menu), `separator` | `<header>` with `<nav aria-label="Main">`; logo is a link home with text or an `aria-label`. | |
| Announcement | `announcement` or `badge` | One line above the hero for a launch or release. | |
| Hero | `badge`, `button`, `text-rotate` or `typewriter` (one, optional), `code-block` (developer tools), `figure` / `aspect-ratio` for a product shot | `h1` states what it is and for whom; one primary and at most one secondary action. Respect reduced motion (the parts already do). | |
| Proof | `stat` or `count-up`, `avatar` (group), `blockquote` | Only real numbers and quotes from the brief. | `testimonials-section` |
| Features | `card` (`CardHeader`, `CardTitle`, `CardDescription`, `CardContent`), `item`, `badge`, icons from `@plankui/icons` | 3 or 6 cards, or alternating rows with a `figure`. | |
| How it works | `stepper` or `timeline`, `kbd`, `code-block` | 3 steps. | |
| Product detail | `tabs`, `code-block`, `lightbox`, `resizable` | Tabs for per-audience or per-language views. | `carousel` |
| Pricing | `card`, `badge`, `button`, `segmented` (monthly / yearly), `separator`, `info-tip` | Mark the recommended plan with a `badge`, not colour alone. The billing toggle needs `"use client"`. | `pricing-section` |
| Comparison | `table` | Use `<TableCaption>`; check marks need text for screen readers. | `data-table` |
| FAQ | `faq-section` | `items={[{ question, answer }]}`, optional `footer`. | |
| Contact / waitlist | `input`, `label` (`Field`), `button`, `toast`; or the free `contact-form` template | Use the `plankui-forms` skill for validation. | `newsletter-section` |
| Final call to action | `card` or a `section` on `bg-paper-2`, `button` | Repeat the primary action. | `cta-section` |
| Changelog teaser | `changelog` | | |
| Cookie notice | `cookie-consent` | Only if the site sets non-essential cookies. | |
| Footer | `separator`, links, `theme-toggle` | `<footer>` with `<nav aria-label="Footer">`. | |

## Layout defaults

- Container: `mx-auto w-full max-w-6xl px-6`.
- Section spacing: `py-20 md:py-28`; alternate `bg-paper` and `bg-paper-2` to separate sections instead of borders everywhere.
- Text widths: headings `max-w-2xl`, body `max-w-prose`.
- Grids: `grid gap-6 md:grid-cols-2 lg:grid-cols-3`.
