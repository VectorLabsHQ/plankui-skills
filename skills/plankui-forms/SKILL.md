---
name: plankui-forms
description: Build forms with free PlankUI components that validate on the client and server and show accessible errors (labels wired with Field, aria-invalid, error summary, focus on the first error). Use when the user asks for a form, sign-up, sign-in, contact, checkout, onboarding, settings or survey form, form validation or error messages, in a project that uses PlankUI or asks for it (React 19, Tailwind CSS v4, Next.js or Vite).
license: MIT
---

# PlankUI forms

Build a form people can fill in with a keyboard and a screen reader, that says clearly what is wrong and keeps what they typed.

Read `references/basics.md` first (real API, free/Pro line, setup, check). `references/patterns.md` has the validation and error code; `references/controls.md` maps field types to free parts.

## Method

1. **List the fields.** For each: name, label (visible, sentence case), type, required or optional, rules (length, format, range), hint text, and the error message for each rule. Messages say what to do: "Enter an email address like name@example.com", not "Invalid". Ask for as little as the task needs; mark optional fields "(optional)" rather than starring required ones.

2. **Write one schema** that client and server both use. Use the project's validator if it has one (Zod, Valibot, Yup); otherwise a plain `validate(values): Record<string, string>` function in `lib/<form>-schema.ts`. Don't add a dependency for a small form.

3. **Read the API** for each control: `node scripts/plankui.mjs usage <slug>` (or the MCP tools / the project's files). Always read `label` (it exports `Field`), `input`, `button`, `toast`, `alert` and the controls from `references/controls.md`. Free blocks and templates to start from: `auth-card`, `contact-form` (template), `settings-section`, `invite-members`, `input-otp`.

4. **Set up and add parts** as in `references/basics.md`; in Next.js App Router run `node scripts/next-client.mjs` after `add`.

5. **Write the form** (`references/patterns.md` has the full example):
   - A real `<form>` with `noValidate` (your messages replace the browser's), `action` or `onSubmit`, and a submit `Button` with `type="submit"` and the `loading` prop while sending.
   - Every control inside `<Field label hint error>`. Field gives the control its `id`, `aria-describedby` and `aria-invalid`. Use `name`, `autoComplete` and the right `type` / `inputMode`.
   - Group radios and related checkboxes in `fieldset` (native `<legend>`).
   - Validate a field on blur, then on change once it has shown an error; validate everything on submit.
   - On a failed submit: show an error summary (`alert variant="danger"`, `role="alert"`) listing each error as a link to its field, and move focus to the summary (or to the only invalid field).
   - Server: validate again with the same schema (Next.js server action with `useActionState`, or the API route), return field errors in the same shape, keep the values.
   - On success: `toast.success(…)`, or move to the next step, and reset only what makes sense.
   - Never disable the submit button to signal invalid input; let people submit and tell them what to fix.
   - Where a Pro part fits (`date-picker`, `file-upload`, `color-picker`, `questionnaire`), use a free alternative from `references/controls.md` and leave the `PlankUI Pro:` comment.

6. **Check.** `node scripts/check.mjs <form files>` and `npm run build`. Then by hand or in a browser: submit empty (summary appears and gets focus, each field shows its message), fix one field (its error clears), tab order follows the visual order, everything works without a mouse, labels are read by the screen reader (check the accessible name in dev tools), and the form is usable at 375 px and at 200% zoom.

7. **Report** the fields and rules, where the schema lives, what the server does, and anything left for the user (real endpoint, email sending).

## Done means

- Every control has a visible label, a hint where needed and a specific error message.
- Same schema on client and server; values survive a failed submit.
- Error summary with focus on submit; `aria-invalid` on invalid fields.
- `check.mjs` 0 FAIL, build succeeds.
