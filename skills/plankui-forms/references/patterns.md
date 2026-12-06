# Form patterns (tested in Next.js 16 with PlankUI, React 19)

The code below passed `check.mjs` and `next build`. Adapt names and rules; keep the structure.

## 1. One schema, client and server: `lib/contact-schema.ts`

```ts
export type ContactValues = { name: string; email: string; topic: string; message: string; consent: string };
export type ContactErrors = Partial<Record<keyof ContactValues, string>>;

// Order = order of the error summary = order on screen.
export const fields: { name: keyof ContactValues; label: string }[] = [
  { name: "name", label: "Name" }, { name: "email", label: "Email" }, { name: "topic", label: "Topic" },
  { name: "message", label: "Message" }, { name: "consent", label: "Consent" },
];

export function validateField(name: keyof ContactValues, v: ContactValues): string | undefined {
  switch (name) {
    case "name": return v.name.trim() ? undefined : "Enter your name.";
    case "email": return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim()) ? undefined : "Enter an email address like name@example.com.";
    case "topic": return ["sales", "support", "press"].includes(v.topic) ? undefined : "Choose what your message is about.";
    case "message": return v.message.trim().length < 20 ? "Write at least 20 characters so we can help." : undefined;
    case "consent": return v.consent === "on" ? undefined : "Tick the box so we can reply to you by email.";
  }
}

export function validate(v: ContactValues): ContactErrors {
  const errors: ContactErrors = {};
  for (const { name } of fields) { const e = validateField(name, v); if (e) errors[name] = e; }
  return errors;
}

export function readForm(data: FormData): ContactValues {
  const get = (k: string) => String(data.get(k) ?? "");
  return { name: get("name"), email: get("email"), topic: get("topic"), message: get("message"), consent: get("consent") };
}
```

With Zod: `schema.safeParse(values)` and map `error.issues` to the same `ContactErrors` shape.

## 2. Server action: `app/contact/actions.ts`

```ts
"use server";
import { readForm, validate, type ContactErrors, type ContactValues } from "@/lib/contact-schema";

export type ContactState = { values: ContactValues; errors: ContactErrors; ok: boolean };

export async function sendContact(_prev: ContactState, data: FormData): Promise<ContactState> {
  const values = readForm(data);
  const errors = validate(values); // same rules as the browser; never trust the client
  if (Object.keys(errors).length) return { values, errors, ok: false }; // values come back, nothing is lost
  // …send it…
  return { values: { name: "", email: "", topic: "", message: "", consent: "" }, errors: {}, ok: true };
}
```

Vite or an API route: same function body behind `POST`, returning `{ errors }` with status 422.

## 3. The form (client component)

Key parts, in order:

```tsx
"use client";
const [state, action, pending] = useActionState(sendContact, { values: empty, errors: {}, ok: false });
const [values, setValues] = useState(state.values);
const [errors, setErrors] = useState<ContactErrors>({});
const [touched, setTouched] = useState<Partial<Record<keyof ContactValues, boolean>>>({});
const [showSummary, setShowSummary] = useState(false);
const summaryRef = useRef<HTMLDivElement>(null);

useEffect(() => {                       // server answer
  setValues(state.values); setErrors(state.errors);
  if (state.ok) toast.success("Message sent", "We reply within one working day.");
  else if (Object.keys(state.errors).length) setShowSummary(true);
}, [state]);
useEffect(() => { if (showSummary) summaryRef.current?.focus(); }, [showSummary]);

const set = (name, value) => {          // re-validate on change only after an error showed
  const next = { ...values, [name]: value }; setValues(next);
  if (errors[name]) setErrors((e) => ({ ...e, [name]: validateField(name, next) }));
};
const blur = (name) => { setTouched((t) => ({ ...t, [name]: true })); setErrors((e) => ({ ...e, [name]: validateField(name, values) })); };
const onSubmit = (event) => {           // client check first; server checks again
  const found = validate(values);
  if (Object.keys(found).length) { event.preventDefault(); setErrors(found); setShowSummary(false); requestAnimationFrame(() => setShowSummary(true)); }
};
const err = (name) => (touched[name] || showSummary ? errors[name] : undefined);

<form action={action} onSubmit={onSubmit} noValidate className="grid max-w-xl gap-6">
  {showSummary && list.length > 0 && (
    <div ref={summaryRef} tabIndex={-1}>
      <Alert variant="danger" title={`Fix ${list.length} things to send your message`}>
        <ul className="list-disc pl-5">{list.map((f) => <li key={f.name}><a href={`#${f.name}`} className="underline">{errors[f.name]}</a></li>)}</ul>
      </Alert>
    </div>
  )}

  <Field label="Email" htmlFor="email" hint="We only use it to reply." error={err("email")}>
    <Input id="email" name="email" type="email" autoComplete="email" value={values.email}
      onChange={(e) => set("email", e.target.value)} onBlur={() => blur("email")} />
  </Field>

  <Fieldset legend="What is it about?" aria-describedby={err("topic") ? "topic-error" : undefined}>
    <RadioGroup id="topic" name="topic" value={values.topic} onValueChange={(v) => set("topic", v)}>
      <RadioCard value="sales" title="Sales" /> …
    </RadioGroup>
    {err("topic") && <p id="topic-error" className="text-xs text-danger-wash-ink">{err("topic")}</p>}
  </Fieldset>

  <Field label="Message" htmlFor="message" error={err("message")}>
    <TextareaCounter id="message" name="message" maxLength={500} value={values.message}
      onChange={(e) => set("message", e.currentTarget.value)} onBlur={() => blur("message")} />
  </Field>

  <div className="flex items-start gap-2">
    <Checkbox id="consent" name="consent" checked={values.consent === "on"} aria-invalid={!!err("consent")}
      aria-describedby={err("consent") ? "consent-error" : undefined}
      onCheckedChange={(c) => set("consent", c === true ? "on" : "")} />
    <Label htmlFor="consent">You can reply to me by email about this message.</Label>
  </div>

  <Button type="submit" loading={pending}>Send message</Button>
</form>
```

Mount `<Toaster />` once (page or root layout).

## Notes

- `Field` wires `id`, `aria-describedby` and `aria-invalid` to a **single** child. Controls that aren't one DOM element (Radix `Select`, `RadioGroup` with a legend, a checkbox with a side label) are wired by hand as above.
- Radix `Checkbox`, `RadioGroup`, `Switch` and `Select` submit their value with `name` inside a `<form>` (hidden input); a checked Checkbox posts `"on"`.
- The summary links jump to `#<id>`; ids must match the control ids.
- Errors say what to do. Keep the text the same on client and server, which the shared schema does for free.
