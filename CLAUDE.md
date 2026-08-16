# Orbital Ops

React + TypeScript dashboard for the ISS Kruger-60 mission control.
Vite SPA, no backend. Static JSON files in `public/api/` simulate an API.

## Commands

- `npm run dev` — Vite dev server
- `npm run build` — production build
- `npm run test` — run Vitest tests
- `npm run test:coverage` — tests with coverage (thresholds: 60% lines, 60% functions, 50% branches)
- `npm run typecheck` — strict TypeScript check via `tsconfig.strict.json`
- `npm run lint` — ESLint with zero warnings allowed
- `npm run dupcheck` — jscpd copy-paste detection (max 3% duplication in `src/`)
- `npm run validate:structure` — structural checks matching ASSIGNMENT.md checkboxes
- `npm run validate` — **full gauntlet**: lint + typecheck + test:coverage + dupcheck + validate:structure. Must pass before every commit.

## Architecture

```
src/
  api/           # Typed fetch client + response type definitions
    client.ts    # Generic getData<T>(path) — single fetch abstraction
    types.ts     # All API response interfaces (Station, Telemetry, Crew, Incidents, etc.)
  components/    # React components — small, focused, compose in App/Dashboard
    Dashboard.tsx  # Thin composition of tiles/panels, not a god component
  domain/        # Pure business logic — NO React, NO DOM. Unit-tested.
                 # Status computation, telemetry math, formatting, thresholds
  hooks/         # Shared React hooks (e.g., useApiResource for fetch/retry/loading)
  config.ts      # Centralized constants: poll intervals, thresholds, colors, magic numbers
  utils.ts       # General UI helpers (formatTimestamp, severityColor)
  App.tsx         # Root layout: Dashboard + grid panels + footer
  main.tsx        # Entry point, renders App into #root
tests/           # Integration/smoke tests
public/api/      # Static JSON data files (station, telemetry, crew, incidents, fuel)
docs/            # Plans and documentation (refactor-plan.md, hooks-demo.md)
```

## Conventions

### TypeScript
- **Zero `any`** in `src/api/`. Every API response must have a complete interface in `types.ts`.
- Typecheck uses `tsconfig.strict.json` (strict mode, noImplicitAny, noUnusedLocals, noUnusedParameters).
- Prefer explicit types for function parameters and return types at module boundaries.

### Components
- **Max 80 non-empty lines per function** in `src/components/` (ESLint `max-lines-per-function`).
- **Max 300 lines per file** (ESLint `max-lines`).
- **Max complexity 10** per function (ESLint `complexity`).
- Components receive typed props or use shared hooks — no inline fetch logic.
- No direct DOM manipulation from components or utils.

### Hooks
- All data fetching goes through a single shared hook in `src/hooks/` (e.g., `useApiResource<T>`).
- Do NOT copy-paste fetch/retry/loading patterns into individual components.
- `react-hooks/exhaustive-deps` is enforced — list all dependencies.

### Domain logic (`src/domain/`)
- Pure functions only: no React, no DOM, no side effects.
- Each domain module gets a colocated unit test (`src/domain/foo.test.ts`).
- Status computation, threshold checks, telemetry downsampling, date formatting all belong here.

### Constants (`src/config.ts`)
- All magic numbers go here: poll interval, O2 thresholds, power thresholds, retry counts, colors.
- Import from config — never hardcode thresholds or intervals in components.

### Testing
- Framework: Vitest + @testing-library/react + jsdom.
- Test locations: `tests/` for smoke/integration, `src/**/*.test.{ts,tsx}` for unit tests.
- Domain logic must have focused unit tests with meaningful assertions (edge cases, not snapshots).
- Coverage thresholds enforced: 60% lines, 60% functions, 50% branches.

### Duplication
- jscpd enforces max 3% duplication across `src/`. Threshold is 45 tokens / 8 lines.
- If you see similar code in two components, extract a shared hook or domain function.

## Locked files — do NOT modify

These are part of the grading contract. CI will reject changes:
- `RUBRIC.md`
- `.github/**`
- `eslint.config.js`
- `tsconfig.strict.json`
- `.jscpd.json`
- `vite.config.ts`
- `scripts/validate.ts`
- `public/api/*.json` (existing files — `fuel.json` may be added)

## Deletion policy

The agent MAY delete without asking:
- `src/components/OldDashboard.tsx` — dead since 2035, nothing imports it
- `legacyStatusLabel()` in utils.ts — only used by OldDashboard
- `OLD_SEVERITY_MAP` in utils.ts — dead, unused
- `getDataOrNull()` in client.ts — unused
- Commented-out code blocks (e.g., the v1 polling implementation in Dashboard.tsx)
- Any export that becomes unused after refactoring

The agent must NOT delete without explicit user approval:
- Any file in `public/api/`
- Test files
- Config files

## Known issues and pitfalls

### O2 threshold discrepancy
- `Dashboard.tsx` uses 19.5 as the O2 critical floor (matches the "mission control wall display" comment).
- `utils.ts::computeStationStatus` uses 19.0 (references "ops handbook rev. C").
- `Dashboard.tsx` degraded threshold is 19.9; `utils.ts` uses 19.8.
- **Decision required:** resolve to a single source of truth in `src/config.ts` and document the choice in `docs/refactor-plan.md`. The Dashboard values (19.5 critical, 19.9 degraded) are the newer operational values.

### Duplicated fetch logic
Three components (CrewPanel, TelemetryChart, IncidentFeed) each have their own copy of the fetch/retry/loading pattern. They have diverged: different retry counts (3, 3, 2), different retry delays (1000ms, 1000ms, 1500ms), and TelemetryChart is missing the `cancelled` guard on unmount. Extract into one shared hook.

### Duplicated formatting/logic
- `Dashboard.tsx` has inline `fmtDate()` that differs from `formatTimestamp()` in utils.ts.
- `TelemetryChart.tsx` has inline downsample logic that duplicates `downsampleTelemetry()` in utils.ts.
- Consolidate into domain functions.

### `flashAlert()` in utils.ts
Directly queries the DOM and calls `.classList.add()` on the result without a null check. Will throw if the element doesn't exist. Should be replaced with React state/ref-based approach.
