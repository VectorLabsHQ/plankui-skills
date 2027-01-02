---
name: plankui-design
description: PlankUI's own design rules for any screen built with PlankUI, and a check that enforces them. Use it while designing or reviewing any page, section or app screen made with PlankUI (React 19, Tailwind CSS v4), when the user asks to polish, tidy or review a PlankUI UI, or says it looks generic, cluttered, templated or "AI-made". Works alongside the other plankui-* skills.
license: MIT
---

# PlankUI design

PlankUI parts already carry the craft: tokens, radii, focus rings, motion. Most bad PlankUI pages come from what is put around the parts: colours from outside the theme, a second primary button, a radius the theme can't change, filler copy, numbers nobody gave. This skill keeps that layer as careful as the parts.

Read `references/basics.md` (real API, free/Pro line, setup) and `references/rules.md` (the rules, each with its check id). Every rule has a reason; the check enforces the ones a script can see.

## When designing

1. **Say what the screen is for, in one line.** Who opens it, and the one thing they do next. That thing gets the only `primary` Button in view.
2. **Write the content before the layout.** Real names, real numbers, real copy from the user or the product. What you don't have stays a marked placeholder (`{/* Placeholder: customer quote */}`), never an invented quote, logo or "10,000+ teams".
3. **Pick parts, then arrange.** `node scripts/plankui.mjs search "<intent>"` and `usage <slug>`. Prefer one strong block per section over a grid of small cards. Pages read top to bottom: one idea per section, each with its own `h2`.
4. **Stay inside the theme.** Colours, radii, fonts and shadows come from tokens, so `data-theme`, `data-style`, `data-accent` and dark mode keep working. If the design needs something the theme can't give, change the theme (`plankui-theme` skill), not the page.
5. **Dropdowns match the app.** Use `Select`, `NativeSelect` or `Combobox`, never a raw `<select>`; keep the chevron 12–14 px in from the edge with room in the padding, and leave the menu's surface as the part draws it (rules D26–D28).
6. **Space, corners, depth.** 4 px steps, 8 px steps from 16 up, inner corners that share the outer one's centre, three layers at most, raised surfaces lighter in dark, accent on about a tenth of the screen (rules D29–D34).
7. **Design every state.** Loading, empty, error, offline, no access, one item, many items, long names. A screen that only works with perfect data is not done.
8. **Check, then look.** Run the check, fix every FAIL and answer every WARN (fix it, or say why it's right here). Then look at it at 375 px and 1280 px, light and dark, and tab through it.

## When reviewing an existing screen

Run the check on its files first. Then read `references/rules.md` top to bottom against the screen and list what breaks a rule, worst first, with the file and line. Fix in that order. Don't restyle what already follows the rules: the theme is the user's choice.

## The check

```bash
node scripts/check.mjs src/app src/components            # parts, a11y, design rules, then tsc
node scripts/check.mjs --no-tsc src/components/hero.tsx  # one file, quickly
node scripts/check.mjs --rules                           # list every rule and its id
```

A line that breaks a rule on purpose takes a reason on the line before or the same line: `// plankui-allow D4: hero uses the brand gradient from the client's guide`. The check skips it and prints the reason, so the choice stays on the record.

## Done means

- `check.mjs` has 0 FAIL, and every WARN is fixed or allowed with a reason.
- One primary action in view; one `h1`; every section labelled.
- No invented proof; every placeholder listed in your report to the user.
- Looked at in light and dark, 375 px and 1280 px, by keyboard.
