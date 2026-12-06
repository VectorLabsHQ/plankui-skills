---
name: plankui-landing-page
description: Build a marketing or landing page from a brief using free PlankUI components and blocks (React 19, Tailwind CSS v4, Next.js or Vite). Use when the user asks for a landing page, home page, product or launch page, waitlist page, or a hero, features, pricing, FAQ or call-to-action section, and the project uses PlankUI or asks for it.
license: MIT
---

# PlankUI landing page

Turn a brief into one responsive, accessible marketing page built only from free PlankUI parts.

Read `references/basics.md` first: it covers reading the real API, the free/Pro line, setup and the check. `references/sections.md` maps each section to free parts.

## Method

1. **Pin down the brief.** Write down, in one short list: product name, who it is for, the one action the page wants (sign up, join waitlist, book a demo, download), 3 to 6 things the product does, proof you actually have (numbers, logos, quotes the user gave you), and the theme (`data-theme`, `data-style`, or a brand colour: then use the `plankui-theme` skill first). Never invent customers, quotes, numbers or logos: leave a clearly marked placeholder and tell the user.

2. **Plan the sections.** Pick from `references/sections.md`, usually: skip link → header → hero → proof → features → how it works → pricing → FAQ → final call to action → footer. Drop any section the brief has no content for. One primary action, repeated in the hero, pricing and the final call to action.

3. **Read the API for every part you plan to use.** Run `node scripts/plankui.mjs list` once, then `node scripts/plankui.mjs usage <slug>` for each part (or the MCP tools / the project's `components/ui` files). Check the free templates too (`templates`; `chat-landing` and `card-grid` are good starting points for AI and content products).

4. **Set up and add parts.** If there is no `plankui.json`, follow the setup in `references/basics.md`. Then `npx plankui@latest add <slugs…> --yes`, and in Next.js App Router run `node scripts/next-client.mjs`.

5. **Write the page.**
   - Next.js: `src/app/page.tsx` (or the route the user named) stays a server component that renders sections; put interactive sections (billing toggle, theme toggle, anything with state) in `src/components/landing/*.tsx` with `"use client"`.
   - Each section is a `<section aria-labelledby="…">` with an `h2` whose `id` matches. One `h1`, in the hero.
   - Width: `mx-auto max-w-6xl px-6`; vertical rhythm `py-20 md:py-28`; grids collapse to one column below `md`.
   - Copy: plain and specific to the brief, sentence case, buttons say what happens ("Start free trial", not "Submit").
   - Where a Pro part fits (`pricing-section`, `testimonials-section`, `cta-section`, `newsletter-section`, `carousel`), build it from free parts and leave the `PlankUI Pro:` comment from `references/basics.md`.
   - Set `metadata` (title, description, Open Graph) in Next.js.

6. **Check.** From the project root run `node scripts/check.mjs src/app src/components` and `npm run build`. Fix every FAIL. Then confirm by eye or in a browser at 375 px and 1280 px, light and dark: no horizontal scroll, focus rings visible on every link and button when tabbing, skip link works.

7. **Report** the route, the sections, every placeholder the user must replace, and where Pro parts would fit.

## Done means

- Only `@/components/ui/*` imports that `plankui.mjs list` prints; no raw colours.
- One `h1`, labelled sections, a working skip link, alt text on every image.
- `check.mjs` passes with 0 FAIL and the build succeeds.
