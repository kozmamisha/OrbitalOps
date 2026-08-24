# The Great Refactor (Exercise 1) — Refactor Plan

## Context

`Dashboard.tsx` is a 336-line god component. Three panels (CrewPanel,
TelemetryChart, IncidentFeed) each carry a diverged copy of the same
fetch/retry/loading dance. `src/api/` is `any`-typed and `types.ts` is
half-finished. Business logic is scattered across components and a `utils.ts`
grab-bag. Dead code lingers (`OldDashboard.tsx` and friends). Magic numbers are
hardcoded everywhere. This plan refactors the app to a clean, typed, tested
architecture **without changing observable behavior**, in ≥4 logical commits,
with this plan committed first (per `scripts/validate.ts` check E1.1).

## O2 threshold decision

The alert thresholds disagreed:

| Source                          | Critical | Degraded | Note                   |
| ------------------------------- | -------- | -------- | ---------------------- |
| `Dashboard.tsx`                 | 19.5     | 19.9     | "mission control wall" |
| `utils.computeStationStatus`    | 19.0     | 19.8     | "ops handbook rev C"   |

**Resolution: unify on 19.5 critical / 19.9 degraded** (Dashboard's newer
operational values) as a single source of truth in `src/config.ts`. The
`utils` variant (19.0/19.8) was never what the UI rendered, so the visible
station status is unchanged by this consolidation.

## Hard constraints (grading contract — locked files)

- **E1.2** `Dashboard.tsx` < 150 non-empty lines (currently 336).
- **E1.3** delete `src/components/OldDashboard.tsx`.
- **E1.4** `src/hooks/` with ≥1 shared hook.
- **E1.5** `src/domain/` with ≥1 pure module.
- **E1.6** zero `any` in `src/api/` (regex bans `: any`, `<any>`, `as any`, `Promise<any>`).
- **E1.7** `src/config.ts` exists.
- Full gauntlet: ESLint (max-warnings 0; components max-lines-per-function 80,
  max-lines 300, complexity 10, exhaustive-deps, no-explicit-any); strict
  typecheck (noUnusedLocals/Parameters); coverage 60% lines / 60% funcs / 50%
  branches; jscpd < 3% (45 tokens / 8 lines).
- **`verbatimModuleSyntax: true`** → every type-only import must be `import type`.
- Do NOT modify locked files. Preserve behavior.

## Target architecture

### `src/config.ts` — single source of truth
`POLL_INTERVAL_MS=5000`; `API_RETRY={attempts:3,delayMs:1000}` (reconciles the
diverged 3/3/2 counts and 1000/1000/1500 delays); `O2={critical:19.5,degraded:19.9}`;
`POWER`, `HULL`, `SLEEP`, `RESUPPLY`, `TREND`; `SPARKLINE_MAX_POINTS=12`;
`NOW_ISO='2036-07-11T09:00:00Z'`; `STATUS_COLOR`, `SEVERITY_COLOR`.

### `src/hooks/useApiResource.ts` (+ colocated test)
One hook replacing all four fetch copies:
`useApiResource<T>(path, opts?) => { data, loading, error, reload }`. Unified
retry from `API_RETRY`; **always** cancel-guarded (fixes TelemetryChart's
missing guard); optional `pollMs`; `onError:'empty'` preserves IncidentFeed's
swallow-to-`{items:[]}`. `reload` memoized via `useCallback`, retry counter held
in a ref → satisfies exhaustive-deps without disabling the rule.

### `src/domain/` — pure modules, each with a colocated `.test.ts`
- `station.ts` — computeStatus, o2Trend, powerTrend, powerBudget, powerAverage
- `incidents.ts` — SEVERITY_RANK, sortBySeverity, unresolvedIncidents,
  countIncidents, topIncident (used by BOTH Dashboard and IncidentFeed — kills the duplicated inline sort)
- `crew.ts` — partitionByDuty, shiftCounts, averageSleep, sortCrew
- `telemetry.ts` — downsample (from utils + TelemetryChart inline), seriesStats, sparklineCoords, latestOf
- `resupply.ts` — resupplyCountdown(nextIso, nowIso)
- `format.ts` — formatTimestamp (from utils) + formatShortDate (ex-inline `fmtDate`)

### `src/components/` — new presentational pieces
`StatusTile.tsx` (all 8 tiles → a view-model array), `DashboardHeader.tsx`,
`AlertBanner.tsx` (React state/ref flash — replaces the `flashAlert` DOM hack),
`Panel.tsx` (shared loading/error/empty shell for the three panels).

### API layer
`src/api/types.ts` — add `ApiPath`, `TelemetrySeries`, `TelemetryResponse`,
`CrewMember`, `CrewResponse`, `Incident`, `IncidentsResponse` (shapes verified
against `public/api/*.json`). `src/api/client.ts` — `getData<T>(path: ApiPath):
Promise<T>` returning `as T` (a generic cast, not `as any` — passes E1.6);
delete the dead `getDataOrNull`.

### `src/utils.ts` — drained then deleted
Move format/downsample/severityColor into domain/config; delete `flashAlert`,
`computeStationStatus`, `legacyStatusLabel`, `OLD_SEVERITY_MAP`; remove the file
once empty and fix imports.

## Dashboard: 336 → < 150 non-empty lines

Fetch + poll → `useApiResource` ×4 (or a composing `useDashboardData()`). All
math (status, trends, power budget, resupply countdown, crew aggregation,
incident counts/sort/top) → domain calls. Inline `fmtDate` → `domain/format`;
delete the inline copy and the commented-out v1 polling block. Eight tiles → a
computed `tiles` view-model rendered via `.map(<StatusTile/>)`. Header and alert
banner → child components. If view-model assembly runs long, extract
`buildTiles()` into `src/domain/dashboardView.ts` to keep component complexity
≤10 and function length ≤80.

## Coverage & duplication strategy

Push branch-heavy logic into pure domain modules and unit-test them at the
boundaries: O2 at 19.5/19.9, power at 50, trends at ±0.15/±2, budget at 55/75,
incident tie-break (newer first), sleep rounding, downsample (len ≤ max
passthrough vs > max bucket-average), resupply day/hour math, format padding.
Domain tests carry the coverage thresholds; the existing smoke test is left
untouched. For jscpd: `StatusTile` + `Panel` + shared domain functions remove
the tile-markup, panel-shell, and incident-sort clones. Keep the new components
thin and presentational (no over-abstraction). `.test.*` is in `.jscpd.json`
ignore, so tests don't trip duplication.

## Commit breakdown (5 commits; each green where possible)

1. **docs: refactor plan (E1.1)** — this file, committed FIRST. Code checks
   still red — expected on the starting repo.
2. **foundation (E1.6, E1.7, E1.4)** — `config.ts`, complete `types.ts`, generic
   `getData<T>`, delete `getDataOrNull`, add `useApiResource` + test (not yet
   wired). Green: lint / typecheck / dupcheck.
3. **domain (E1.5)** — all `domain/*.ts` + tests; keep old `utils` exports alive
   so component imports don't break yet. Coverage now clears thresholds.
4. **components (E1.2)** — rewrite Dashboard via domain + hook; add StatusTile /
   DashboardHeader / AlertBanner / Panel; rewire the three panels; replace
   `flashAlert` with React state. Gauntlet green except E1.3.
5. **cleanup (E1.3)** — delete `OldDashboard.tsx`, `legacyStatusLabel`,
   `OLD_SEVERITY_MAP`, drained `utils.ts`; fix imports. FULL gauntlet green.

## Risks & regression avoidance

- **Polling stale closure:** replace `setTick(tick+1)` under `[]` deps with
  `reload()` inside the hook; preserve the 5000ms cadence.
- **flashAlert null-deref (real bug):** move to `AlertBanner` internal `flashing`
  state (600ms) triggered when latest O2 < critical; no DOM access from a util.
- **IncidentFeed swallow:** preserved via `onError:'empty'` → `{items:[]}` after
  retries. Documented quirk, not silently changed to surface errors.
- **Import ordering:** keep old `utils` exports until the Commit 4 rewire; delete
  in Commit 5 → no commit has dangling imports or unused-locals violations.
- **verbatimModuleSyntax:** all type imports use `import type`.
- **Timing:** run `dupcheck` after Commits 4 & 5; land domain tests before the
  component rewrite so coverage never dips mid-series.

## Verification

After each commit: `npm run validate` (or targeted `lint` / `typecheck` /
`test:coverage` / `dupcheck` / `validate:structure`). Manual: `npm run dev`,
confirm all tiles/panels render identical values, status pill color unchanged,
polling refreshes, `?fail=1` still shows error + retry, IncidentFeed still
empties on failure. Final: full `npm run validate` green, all E1.1–E1.7 pass.
