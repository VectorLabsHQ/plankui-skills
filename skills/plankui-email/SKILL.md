---
name: plankui-email
description: Build transactional emails (welcome, verify email, password reset, magic link, receipt, invoice, invite, alert, weekly summary) with React Email in PlankUI's look, using the project's own PlankUI tokens resolved to email-safe hex. Use when the user asks for an email template, transactional email, React Email or emails that match their PlankUI app.
license: MIT
---

# PlankUI email

Write transactional emails with React Email that look like the PlankUI app they come from and render in Gmail, Outlook and Apple Mail.

PlankUI has no email components: its components use Radix, CSS variables and `oklch()`, none of which work in email clients. So emails are built with React Email's components and PlankUI's **tokens**, resolved to hex by `scripts/email-theme.mjs`. Read `references/basics.md` for how PlankUI's tokens and themes work, and `references/email-parts.md` for the PlankUI-look patterns.

## Method

1. **Collect the facts.** For each email: trigger, subject (under 50 characters, says what happened), preview text, the one action (if any) and its URL, the data it shows (typed props), who sends it, and the footer facts (company name, postal address for marketing-adjacent mail, why they got it). Never invent a company address or legal text: leave a marked placeholder.

2. **Read the real tokens.** Find the project's `tokens.css` (after `npx plankui@latest init` it is `src/tokens.css` or `tokens.css`; otherwise `node scripts/plankui.mjs setup` prints it). Find the theme on `<html data-theme>` in the app's layout. Then:

   ```bash
   node scripts/email-theme.mjs src/tokens.css --theme <id> > emails/theme.ts
   ```

   It writes hex colours (paper, ink, muted, rule, accent, accent-ink, washes, danger/success/warning), the display and body font with safe fallbacks, and radii scaled by `--radius-factor`. Use only these values in the emails. Light mode only: most clients apply their own dark mode.

3. **Install React Email.** If the project already has `@react-email/components` (v4/v5), import components from there and `render` from `@react-email/render`. Otherwise `npm install react-email -E` (v6: components and `render` both come from `react-email`). Add scripts: `"email:dev": "email dev --dir emails"` and `"email:export": "email export --dir emails --outDir emails/out && email export --dir emails --outDir emails/out/text --plainText"` (with `--plainText` the CLI writes only `.txt`, so it runs twice). Use React Email's own docs (or its `react-email` skill, if installed) for component props; don't guess.

4. **Write a shared layout** `emails/components/layout.tsx` from `references/email-parts.md`: `Html lang`, `Head`, `Preview`, `Body` on `color.paper2`, a 560 px `Container` card on `color.paper` with a `color.rule` border and `radius.card`, logo or product name, content, footer in `color.muted`.

5. **Write each email** in `emails/<name>.tsx` as a default export with typed props and realistic sample data in a `preview` object, used both as `PreviewProps` and as the fallback: `const { a, b } = { ...preview, ...props };`. `email export` renders every file with no props, so an email that reads `props.items.reduce` without the fallback fails to export. Put shared parts in `emails/components/` (the CLI skips that folder).
   - One `Heading` (the subject in other words), short paragraphs, one primary `Button` styled like a PlankUI primary button (`color.accent` fill, `color.accentInk` text, `radius.input`, a 2 px bottom border in `color.accentEdge` for the keycap edge), with the same link as plain text below for clients that strip buttons.
   - Codes (OTP, verification) in large monospace with letter-spacing, and say how long they last.
   - Receipts and summaries: `Row`/`Column` or a table with `role="presentation"`, numbers right-aligned, totals in `color.ink`.
   - Status colours use the wash pairs (`successWash` + `successWashInk`, …) with words, never colour alone.
   - Every `Img` has `alt`, `width` and `height` and an absolute https URL.
   - Where a PlankUI Pro part might be expected: none applies here; PlankUI has no email parts, free or Pro.

6. **Check.**
   ```bash
   npx tsc --noEmit
   npm run email:export
   node scripts/check.mjs --email emails/out
   ```
   `check.mjs --email` fails on CSS variables, `oklch()`, missing `lang`, images without `alt`, and HTML over Gmail's 102 KB clip; it warns on flex/grid. Read `emails/out/text/*.txt` too: the plain-text version must make sense alone. Open `npm run email:dev` to look at each email at 375 px and 600 px.

7. **Report** each email (file, subject, props), how to render and send it (`render(<Email {...props} />)` and `render(…, { plainText: true })` with the project's sender), and every placeholder left.

## Done means

- Colours, fonts and radii come only from `emails/theme.ts`, generated from the app's real tokens.
- Each email exports HTML and plain text, passes `check.mjs --email` with 0 FAIL, and type-checks.
