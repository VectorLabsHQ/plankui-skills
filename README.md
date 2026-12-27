# plankui-skills

Agent skills that build UI with [PlankUI](https://plankui.com): free, open-source React 19 and Tailwind CSS v4 components on Radix UI or Base UI. Made by Vector Labs. MIT.

| Skill | What it builds |
|---|---|
| `plankui-landing-page` | A marketing or landing page from a brief, section by section, from free PlankUI blocks |
| `plankui-dashboard` | An app or admin screen with real loading, empty, error and partial states |
| `plankui-forms` | Forms with one schema on client and server, `Field`-wired labels, an error summary and focus management |
| `plankui-email` | Transactional emails with React Email in PlankUI's look, from the app's own tokens resolved to hex |
| `plankui-theme` | A brand palette, fonts and radius applied to PlankUI's tokens as a `data-theme`, with a WCAG contrast report |
| `plankui-design` | PlankUI's own design rules (D1–D38: theme colours, radii, fonts and shadows, spacing, corners and depth, one primary action, type and layout, dropdowns with inset chevrons and the app's own menus, motion, honest copy) for designing or reviewing any PlankUI screen |

Source: https://github.com/VectorLabsHQ/plankui-skills.

## How it works

Every skill follows the same three rules:

1. **Read the real API.** Before writing a component the agent reads its props and usage from the project's own `components/ui` file, the PlankUI MCP server (`@plankui/mcp`), or `scripts/plankui.mjs`, a small client that starts that server with `npx -y @plankui/mcp` and prints one answer (`list`, `search`, `usage`, `get`, `templates`, `template`, `setup`, `theming`, `free`). Skills never write props from memory.
2. **Free parts only.** The MCP registry holds only free components. Where a PlankUI Pro part would fit (`pricing-section`, `data-table`, `sidebar`, `date-picker`, …) the skill builds the section from free parts and leaves a `PlankUI Pro:` comment. `references/basics.md` lists the Pro parts.
3. **Check before done.** `scripts/check.mjs` fails on Pro or unknown `@/components/ui/*` imports, raw colour classes and hex styles, images without alt text, `onClick` on non-interactive elements, icon-only buttons without a label, unlabelled form controls and more than one `h1`, then PlankUI's design rules D1–D30 (`check.mjs --rules` lists them; `plankui-design/references/rules.md` explains each; `--no-design` skips them; a line can keep a rule break with `// plankui-allow D<n>: <reason>`), then runs `tsc --noEmit`. Copied parts in `components/ui/` skip the design rules. `check.mjs --email` checks exported email HTML: no CSS variables or `oklch()`, `lang`, alt text and Gmail's 102 KB limit. Each skill then runs the project's build.

Helper scripts (Node 18+, no dependencies):

| Script | Used by | Does |
|---|---|---|
| `plankui.mjs` | all | Asks the PlankUI MCP server; `PLANKUI_MCP=/path/server.mjs` uses a local copy |
| `check.mjs` | all | The checks above |
| `next-client.mjs` | all | Adds `"use client"` to PlankUI files that use hooks or inline handlers. Next.js App Router needs it, or a server page that renders one fails with `useState is not a function`. PlankUI's registry build now adds the directive itself (same detection), so this only fixes copies made from an older registry |
| `color.mjs` | theme, email | OKLCH ↔ hex, WCAG contrast, a resolver for `tokens.css` (`node color.mjs` self-tests) |
| `brand-theme.mjs` | theme | Brand hex + fonts → a `[data-theme]` block and a contrast table |
| `email-theme.mjs` | email | `tokens.css` + theme → `emails/theme.ts` with hex colours, fonts and radii |

The shared files live in `shared/` and are copied into every skill by `node scripts/sync.mjs`, so each skill folder also works on its own. Edit `shared/`, then run sync.

```
plankui-skills/
├── .claude-plugin/plugin.json        plugin manifest
├── .claude-plugin/marketplace.json   one-plugin marketplace pointing at ./
├── .mcp.json                         adds the PlankUI MCP server with the plugin
├── shared/                           scripts and basics.md, copied into each skill
├── scripts/sync.mjs
└── skills/<name>/SKILL.md, references/, scripts/
```

## Install

### Claude Code

As a plugin (skills plus the PlankUI MCP server). Once the folder is pushed to GitHub:

```bash
claude plugin marketplace add VectorLabsHQ/plankui-skills
```

```bash
claude plugin install plankui-skills@plankui
```

From a local checkout instead: `claude plugin marketplace add ./plankui-skills`, then the same install. Inside a session the same commands work as `/plugin marketplace add …` and `/plugin install …`. Skills show up as `/plankui-skills:plankui-landing-page` and so on, and also load on their own when a request matches their description.

Without the plugin, copy skill folders into `~/.claude/skills/` (all projects) or `.claude/skills/` (one project), and add the MCP server with `claude mcp add plankui -- npx -y @plankui/mcp` (optional: the skills fall back to `scripts/plankui.mjs`).

### Codex

Codex reads skills from `~/.agents/skills/` (all projects) or `.agents/skills/` in the repository:

```bash
mkdir -p ~/.agents/skills && cp -R plankui-skills/skills/* ~/.agents/skills/
```

Optional MCP server, in `~/.codex/config.toml`:

```toml
[mcp_servers.plankui]
command = "npx"
args = ["-y", "@plankui/mcp"]
```

### Cursor

Cursor reads skills from `.cursor/skills/` or `.agents/skills/` in the project, or `~/.cursor/skills/` for all projects:

```bash
mkdir -p ~/.cursor/skills && cp -R plankui-skills/skills/* ~/.cursor/skills/
```

Optional MCP server, in `.cursor/mcp.json`:

```json
{ "mcpServers": { "plankui": { "command": "npx", "args": ["-y", "@plankui/mcp"] } } }
```

### Other agents

Any agent that reads the Agent Skills format (a folder with `SKILL.md`) can use the folders in `skills/` as they are. Agents without skill support can be pointed at a `SKILL.md` directly ("follow plankui-skills/skills/plankui-forms/SKILL.md").

## Test

The skills were tested in a scratch Next.js 16.4 app (React 19.3, Tailwind 4.3, `plankui init` with Radix), one after another:

| Skill | Built | Result |
|---|---|---|
| landing page | Hero, features, how it works, pricing with billing toggle (Pro `pricing-section` marked), FAQ, CTA (Pro `cta-section` marked), skip link | `check.mjs` 0 FAIL after it caught a guessed `Badge variant="soft"` through `tsc`; `next build` passes |
| dashboard | `/orders` with `PageHeader`, `StatCards`, sortable `Table` (Pro `data-table` marked), `ChartCard` + `BarChart`, `loading.tsx`, `error.tsx`, `?state=empty|error` | 0 FAIL, build passes; normal, empty and error states rendered and checked in HTML |
| forms | Contact form: shared schema, server action with `useActionState`, `Field`, `RadioGroup` in `Fieldset`, `TextareaCounter`, `Checkbox`, error summary with focus, toast | 0 FAIL, build passes |
| email | Verify-code and receipt emails on `react-email` 6.11 | `tsc` passes, HTML + text export, `check.mjs --email` 0 FAIL |
| theme | `#0F766E`, Fraunces, radius 0.75, tint, flat | Contrast PASS (one WARN: accent as text on dark paper), build passes, the theme block is in the CSS, and `email-theme.mjs` picks it up |

`check.mjs` was also run on a deliberately bad page and reported all 8 planted faults. The design rules (2026-12-06) caught all 28 planted breaks in two test files with 0 false alarms on a clean one, and on the five `plankui-templates` apps they raised 4 warnings and 1 radius FAIL in total.

## Publish an update

1. Edit `shared/` or a skill, then `node scripts/sync.mjs`.
2. `node shared/color.mjs` (self-test), and run the changed skill once in a scratch app.
3. Bump `version` in `.claude-plugin/plugin.json` and `.claude-plugin/marketplace.json`. After an `@plankui/mcp` release, also raise the pinned version in `.mcp.json` and `MCP_VERSION` in `shared/plankui.mjs` (the Claude plugin directory accepts pinned launchers only).
4. `claude plugin validate .` must say "Validation passed". The icon at `.claude-plugin/icon.png` is PlankUI's `public/logo.svg` rendered at 1024 px (`sips -s format png -z 1024 1024`); re-render it if the logo changes.
5. Push to the GitHub repository the marketplace is added from. Users get it with `claude plugin marketplace update plankui`. Codex and Cursor users copy the folders again.
6. The Claude plugin directory (https://claude.ai/directory/manage, Submit new → Plugin bundle, tracking `main`) re-scans each push; publish the new version from the portal. Listed on Stacks at https://stacksoftools.com/tools/plankui-skills/ (`stacks/data/source/added.json`).

Contact and publisher: Vector Labs, https://plankui.com.
