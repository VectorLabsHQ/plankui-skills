---
name: plankui-dashboard
description: Build an app, admin or dashboard screen with free PlankUI components, with real loading, empty, error, offline and no-access states and accessible tables, stats and charts (React 19, Tailwind CSS v4, Next.js or Vite). Use when the user asks for a dashboard, admin panel, analytics or overview page, a list or table screen, a settings screen, or any screen people work in, and the project uses PlankUI or asks for it.
license: MIT
---

# PlankUI dashboard

Build one working app screen: a header, the data in stats, tables, lists or charts, and every state the data can be in.

Read `references/basics.md` first (real API, free/Pro line, setup, check). `references/states.md` has the state patterns and `references/parts.md` maps screen pieces to free parts.

## Method

1. **Model the data.** Write the TypeScript type of what the screen shows and where it comes from (a fetch, a server action, props). If there is no backend yet, write a typed `getX()` function with sample data in one place, so it can be swapped later. Don't sprinkle literals through the JSX.

2. **List the states.** For each region that loads data: loading, empty (no data yet), filtered-empty (no matches), error (with retry), offline (the last saved copy), no access, partial (some widgets failed), and the normal state. Write each message for this screen, never "Something went wrong". Also: long text, one item, many items, slow network. `references/states.md` shows the PlankUI part for each.

3. **Read the API.** `node scripts/plankui.mjs list` (or the MCP tools), then `usage <slug>` for each part. Blocks worth checking first: `page-header`, `stat-cards`, `chart-card`, `bar-chart`, `line-chart`, `bar-list`, `sparkline`, `table`, `empty-state`, `skeleton`, `alert`, `error-page`, `activity-feed`, `plan-usage`, `api-keys`, `settings-section`, `applied-filters`, `account-menu`, `invite-members`.

4. **Set up and add parts** as in `references/basics.md`; in Next.js App Router run `node scripts/next-client.mjs` after `add`.

5. **Write the screen.**
   - Next.js: the route (`src/app/<name>/page.tsx`) fetches on the server where it can and renders sections; `loading.tsx` renders skeletons with the same layout; `error.tsx` (`"use client"`) shows an `alert` with a retry button calling `reset()`; regions with client state (filters, sorting, selection, tabs) live in `"use client"` components.
   - Vite / client fetch: one hook per resource returning `{ data, error, isLoading, retry }`, and the same states.
   - Layout: `PageHeader` (gives the page its `h1`) → stats → main region → secondary regions. `grid gap-6 lg:grid-cols-3`, the main region `lg:col-span-2`.
   - Tables: `<TableCaption>` (can be `sr-only`), `scope="col"` headers via `TableHead`, `TableSortButton` for sortable columns plus `aria-sort` on that `TableHead` (the button sets `aria-sort` on itself, where screen readers ignore it), row actions in a `dropdown-menu` with a labelled trigger (`IconButton label="Actions for {name}"`).
   - Charts: every chart has a text equivalent (a caption with the key number, or the same data in a table) and never relies on colour alone.
   - Live updates: announce with `toast` or an `aria-live="polite"` region, never by moving focus.
   - Where a Pro part fits (`sidebar`, `data-table`, `area-chart`, `donut-chart`, `date-picker`, `notification-center`, the `dashboard` template), build from free parts and leave the `PlankUI Pro:` comment.

6. **Exercise the states.** Add a way to see each state without a broken backend: the `state-switch` component above the screen, or a `?state=loading|empty|error|offline|denied` search param read in development. Look at each one.

7. **Check.** `node scripts/check.mjs src/app src/components`, then `npm run build`. Tab through the screen: every control reachable, visible focus, no keyboard trap, dialogs return focus. Check 375 px and 1280 px, light and dark.

8. **Report** the route, the data type and where to plug the real source, how to view each state, and where Pro parts would fit.

## Done means

- Loading, empty, error (with retry), offline, no access and normal states exist for every data region and were viewed.
- `check.mjs` 0 FAIL, build succeeds, one `h1` (from `PageHeader`).
