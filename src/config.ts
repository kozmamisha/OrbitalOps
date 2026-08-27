// Centralized constants: poll intervals, thresholds, colors, retry counts.
// Single source of truth — never hardcode these in components or domain.

export const POLL_INTERVAL_MS = 5000;

// Unified fetch retry policy. Reconciles the three diverged copies that used
// to live in CrewPanel (3/1000), TelemetryChart (3/1000) and IncidentFeed (2/1500).
export const API_RETRY = { attempts: 3, delayMs: 1000 } as const;

// O2 alert floors. Resolved to the newer "mission control wall display" values
// (19.5 critical / 19.9 degraded), superseding the stale 19.0/19.8 "ops handbook
// rev. C" numbers that used to sit in utils.ts. See docs/refactor-plan.md.
export const O2 = { critical: 19.5, degraded: 19.9, cabinNominal: 20.9 } as const;

export const POWER = { degraded: 50, budgetMax: 90, budgetWarnPct: 75, budgetBadPct: 55 } as const;

export const HULL = { tempHigh: 40, tempLow: -30, integrityBad: 98, integrityWarn: 99 } as const;

export const SLEEP = { bad: 6, warn: 7 } as const;

export const RESUPPLY = { badDays: 7, warnDays: 14 } as const;

// Fuel runway thresholds (days of fuel remaining), newest → oldest tank drain.
export const FUEL = { criticalDays: 30, warnDays: 60 } as const;

export const TREND = { o2Delta: 0.15, powerDelta: 2, lookback: 4 } as const;

export const SPARKLINE_MAX_POINTS = 12;

// The fixed "now" the dashboard renders against (the datasets are a frozen snapshot).
export const NOW_ISO = '2036-07-11T09:00:00Z';
export const TODAY_PREFIX = NOW_ISO.slice(0, 10);

export const STATUS_COLOR = {
  NOMINAL: '#3ddc84',
  DEGRADED: '#ffb020',
  CRITICAL: '#ff4d4d',
} as const;

export const SEVERITY_COLOR = {
  critical: '#ff4d4d',
  warning: '#ffb020',
  info: '#4da3ff',
  default: '#8892a6',
} as const;

export const CREW_DOT = { onDuty: '#3ddc84', offDuty: '#8892a6' } as const;

export const CHART_STROKE = { normal: '#4da3ff', breach: '#ff4d4d' } as const;
