---
name: create-dashboard-widget
description: Create a new Orbital Ops dashboard widget following the repository's established architecture — typed data via the shared useApiResource hook, pure logic in src/domain with a colocated unit test, the shared Panel shell, constants in src/config.ts, and manual registration in App.tsx. Use whenever a task requires creating or extending a dashboard widget.
allowed-tools: Read, Grep, Glob, Write, Edit, Bash(npm run test:*), Bash(npm run test:coverage:*), Bash(npm run validate:*), Bash(npx vitest:*)
---

# Create Dashboard Widget

## Purpose

Create a new dashboard widget using the repository's established patterns —
not a new architecture, data-fetching strategy, UI pattern, or testing approach.

## Core principle

Inspect the existing widgets before writing code. General React/TS knowledge is
not a substitute for project conventions. Prefer, in order:

1. Existing repository patterns over new patterns.
2. Reuse over duplication.
3. The newest/refactored implementation over legacy.
4. The smallest change that satisfies the requirement.
5. Existing abstractions over new ones.

Do not refactor unrelated code while adding a widget.

## Canonical reference

The canonical widget is **`src/components/FuelReserves.tsx`** (data panel in the
`App.tsx` grid). Read it and its siblings (`CrewPanel.tsx`, `IncidentFeed.tsx`,
`TelemetryChart.tsx`) before starting — they all share the same shape.

The established layers a widget touches:

| Layer | Where | Reuse |
| --- | --- | --- |
| Data source | `public/api/<name>.json` | static JSON |
| Types | `src/api/types.ts` | add response interface + `<name>` to `ApiPath` |
| Constants | `src/config.ts` | thresholds/colors — never hardcode |
| Pure logic | `src/domain/<name>.ts` + `.test.ts` | no React/DOM; colocated unit test |
| Component | `src/components/<Widget>.tsx` | `useApiResource<T>('<name>')` + shared `Panel` shell |
| Styles | `src/styles.css` | reuse `--ok/--warn/--bad` tokens; bespoke `.<name>-*` classes |
| Registration | `src/App.tsx` | manual — import + one `<Widget/>` in `.grid` (no registry) |
| Test | `src/components/*.test.tsx` | mock `useApiResource`; assert rendered output |

The full annotated, copy-ready template for each layer is in
[references/widget-template.md](references/widget-template.md). Read it before
scaffolding.

## Steps

1. **Investigate** — read `FuelReserves.tsx` + one sibling and the layer files above.
2. **Confirm the spec** — if data shape, placement, thresholds, or a required
   calculation is unspecified, ask the user; do not invent conventions.
3. **Scaffold** each layer per `references/widget-template.md`, reusing existing
   abstractions.
4. **Verify** — `npm run validate` must pass (lint, typecheck, coverage 60/60/50,
   dupcheck <3%, structure). Keep domain logic unit-tested.

## Avoid guessing

Do not invent a repository-specific convention when no example exists. If a
required pattern, registration mechanism, API structure, or naming convention is
missing, or multiple patterns conflict with no clear canonical one — search the
repo, then ask the user before establishing anything project-wide. Small, purely
local decisions: pick the simplest choice consistent with surrounding code.
