# Widget Template

Full annotated, copy-ready template for a new Orbital Ops dashboard widget.
Modeled on the canonical widget `src/components/FuelReserves.tsx`. Replace
`Foo` / `foo` with the widget name; keep the structure.

Throughout: type-only imports MUST use `import type` (`verbatimModuleSyntax` is
on). No `any` anywhere in `src/api`. ESLint limits in `src/components`:
max 80 lines/function, complexity 10 — split a big component into small
sub-components (as FuelReserves does with `FuelBody` / `FuelTankRow`).

## 1. Data — `public/api/foo.json`

Static JSON matching the response shape. Note: the PreToolUse hook blocks writes
under `public/api/**`; scope the hook or note the exception if adding a new file.

```json
{ "updated": "2036-07-11T09:00:00Z", "items": [] }
```

## 2. Types — `src/api/types.ts`

Add the response interface and extend the closed `ApiPath` union:

```ts
export type ApiPath = 'station' | 'telemetry' | 'crew' | 'incidents' | 'fuel' | 'foo';

export interface FooItem { id: string; /* ...fields... */ }
export interface FooResponse { updated: string; items: FooItem[]; }
```

## 3. Constants — `src/config.ts`

Every threshold/color/interval lives here — never hardcode in the component or
domain:

```ts
export const FOO = { warn: 60, critical: 30 } as const;
```

## 4. Domain — `src/domain/foo.ts` (+ `foo.test.ts`)

Pure functions only: no React, no DOM, no side effects. All the widget's math
goes here so it can be unit-tested and reused. Reuse the shared `Tone` type.

```ts
import { FOO } from '../config';
import type { FooResponse } from '../api/types';
import type { Tone } from './tone';

export function fooMetric(data: FooResponse): number { /* ...pure math... */ return 0; }
export function fooTone(value: number): Tone {
  if (value < FOO.critical) return 'bad';
  if (value < FOO.warn) return 'warn';
  return 'ok';
}
```

Colocated test — assert boundaries, not snapshots:

```ts
import { test, expect } from 'vitest';
import { fooTone } from './foo';

test('fooTone thresholds', () => {
  expect(fooTone(29)).toBe('bad');
  expect(fooTone(30)).toBe('warn');
  expect(fooTone(60)).toBe('ok');
});
```

## 5. Component — `src/components/FooWidget.tsx`

Thin: fetch via the shared hook, render through the shared `Panel` shell, push
detail into small sub-components. `Panel` already renders loading/error/retry —
the widget only provides the success content (its own `<h2>` + body).

```tsx
import { useApiResource } from '../hooks/useApiResource';
import Panel from './Panel';
import { fooMetric, fooTone } from '../domain/foo';
import { toneClass } from '../domain/tone';
import type { FooResponse } from '../api/types';

export default function FooWidget() {
  const { data, loading, error, reload } = useApiResource<FooResponse>('foo');
  return (
    <Panel title="Foo" loading={loading} error={error} loadingText="Loading foo…" onRetry={reload}>
      {data && <FooBody data={data} />}
    </Panel>
  );
}

function FooBody({ data }: { data: FooResponse }) {
  const value = fooMetric(data);
  return (
    <>
      <h2>Foo</h2>
      <div className={'foo-value ' + toneClass(fooTone(value))}>{value}</div>
    </>
  );
}
```

Options the hook accepts: `{ attempts, delayMs, pollMs, fallback }`. Use
`fallback` (a stable module constant) only to preserve a deliberate
swallow-to-empty behavior, as `IncidentFeed` does.

## 6. Styles — `src/styles.css`

Reuse the CSS variables (`--ok`, `--warn`, `--bad`, `--muted`, `--accent`,
`--panel`, `--border`). Add bespoke `.foo-*` classes alongside the sibling
`.crew-*` / `.incident-*` blocks. Reuse `tile-ok/warn/bad` as tone tokens for
colored text if useful, e.g. `.foo-value.tile-bad { color: var(--bad); }`.

## 7. Registration — `src/App.tsx`

There is no registry. Import the component and place it in the `.grid`:

```tsx
import FooWidget from './components/FooWidget';
// ...inside <div className="grid"> ...
<FooWidget />
```

## 8. Test — `src/components/*.test.tsx`

Mock the shared hook and assert rendered output (add to `panels.test.tsx` or a
colocated file):

```tsx
import { vi } from 'vitest';
vi.mock('../hooks/useApiResource');
const mockHook = vi.mocked(useApiResource);

test('FooWidget renders its metric', () => {
  mockHook.mockReturnValue({ data: fooFixture, loading: false, error: '', reload: vi.fn() });
  render(<FooWidget />);
  // expect(screen.getByText(...)).toBeTruthy();
});
```

## Verify

Run `npm run validate` — lint (0 warnings), typecheck (strict), coverage
(60% lines / 60% funcs / 50% branches), dupcheck (<3%), and structural checks
must all pass.
