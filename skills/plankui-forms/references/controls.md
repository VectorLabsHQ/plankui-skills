# Field types and free PlankUI controls

Read props with `node scripts/plankui.mjs usage <slug>` before using any of these.

| Field | Free part | Wiring |
|---|---|---|
| Text, email, URL, phone | `input` (`Input`, with `leading` / `trailing` slots) | `<Field label error><Input name type autoComplete /></Field>` |
| Password | `password-input` (`showStrength`) | `autoComplete="new-password"` or `"current-password"` |
| Long text | `textarea`, or `textarea-counter` with `maxLength` | The counter announces the remaining characters. |
| Number, quantity | `number-input` | Give `min`, `max`, `step`; also validate on the server. |
| One-time code | `input-otp` | `autoComplete="one-time-code"`. |
| Search | `search-field` | `role="search"` on the wrapping form. |
| Tags | `tag-input` | |
| Time | `time-field` | |
| Pick one, short list (≤ 5) | `radio-group` (`RadioGroup`, `RadioGroupItem`, `RadioCard`) inside `fieldset` (`Fieldset legend`) | The legend is the question; each item gets a `Label htmlFor`. |
| Pick one, longer list | `native-select` (best on phones, needs `aria-label` or a Field), `select` (Radix), `combobox` (with search) | `Select` is not a DOM element, so `Field` can't wire it: give `SelectTrigger` an `id` and use `<Field htmlFor="that-id">`, or add `aria-label` to the trigger. |
| Pick many | `checkbox` + `Label htmlFor`, `checkbox-card`, `toggle-group` | Group in `Fieldset`. |
| On/off that applies at once | `switch` | Not inside a submit form unless the form saves it; settings save on toggle (use `settings-section`). |
| Range | `slider` | Give `aria-label` or wrap in `Field`; show the value as text. |
| Rating | `rating` | |
| Date | `calendar` in a `popover`, or `<Input type="date">` | Pro alternative: `date-picker`. |
| File | `<Input type="file">` with `accept`, size checked on client and server | Pro alternative: `file-upload`. |
| Colour | `<Input type="color">` | Pro alternative: `color-picker`. |
| Consent | `checkbox` + `Label` with the policy link | Unchecked by default. |
| Submit | `button` `type="submit"` with `loading` | Say what happens: "Create account". |
| Secondary actions | `button` `variant="secondary"` / `"ghost"`, `type="button"` | |
| Messages | `alert` (renders `role="alert"`), `toast` (mount `Toaster` once) | |
| Multi-step | `stepper` | Each step validates before moving on; keep values across steps. |
| Sign in / up | `auth-card` block, `sign-in` template, `divider` ("or") | |
