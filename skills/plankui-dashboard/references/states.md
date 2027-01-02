# Data states with free PlankUI parts

Read each part's props with `node scripts/plankui.mjs usage <slug>` before using it.

| State | Part | Pattern |
|---|---|---|
| Loading (first load) | `skeleton` | Same grid and sizes as the loaded layout, so nothing jumps. Wrap the region in `aria-busy="true"` and give it a visually hidden "Loading <thing>…" text. In Next.js put it in `loading.tsx` or a `<Suspense fallback>`. |
| Loading (refresh, action) | `spinner`, `button` `loading` prop | Keep the old data on screen; show the spinner in the button or header. |
| Empty (nothing yet) | `empty-state` | `title` says what will be here, `description` how it gets here, `action` is the button that creates the first one. |
| Empty (filters match nothing) | `empty-state` + `applied-filters` | Different words from the first-run empty state, and a "Clear filters" action. |
| Error (region) | `alert` `variant="danger"` | Plain words for what failed, an `action` with a Retry button. Don't hide the rest of the page. |
| Error (whole page) | `error-page` | `code`, `title`, `description`, `actions` (Retry, Home). In Next.js `error.tsx` with `"use client"` and `reset()`. Not-found: `not-found.tsx` with `error-page code={404}`. |
| Partial | `alert` `variant="warning"` per failed widget | Other widgets render normally. |
| Success after an action | `toast.success(title, description)` | Mount `<Toaster />` once in the layout. Destructive actions confirm first with `alert-dialog`, and offer Undo in the toast where possible. |
| Near a limit | `plan-usage`, `progress` (`Meter`), `agent-limits` | Warn in words, not only colour. |
| Offline | `offline-notice` | Keep the last saved copy on screen and say from when it is. Say what happens to changes made now, and only promise what the code does. |
| No access | `empty-state` with a lock `icon` | Who can see this, and a button to ask them. The data never reaches the browser: check on the server. |
| Stale | `status-indicator`, `timestamp` | "Updated 5 min ago" with a machine-readable time. |

## Viewing states in development

```tsx
// src/app/<route>/page.tsx (server)
export default async function Page({ searchParams }: { searchParams: Promise<{ state?: string }> }) {
  const { state } = await searchParams;
  const forced = process.env.NODE_ENV !== "production" ? state : undefined;
  const result = forced === "error" ? { error: new Error("Forced") } : await getOrders().then((data) => ({ data }), (error) => ({ error }));
  …
}
```

Then open `?state=empty` and `?state=error`, or put `<StateSwitch>` from `state-switch` above the screen, and throttle the network for loading.
