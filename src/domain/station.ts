// Station status + telemetry-derived tones and trends. Pure, no React/DOM.
import { HULL, O2, POWER, TREND } from '../config';
import type { Tone } from './tone';

export type StationStatus = 'NOMINAL' | 'DEGRADED' | 'CRITICAL';

export interface StatusInput {
  latestO2: number;
  latestPower: number;
  unresolvedCritical: number;
}

export function computeStatus({ latestO2, latestPower, unresolvedCritical }: StatusInput): StationStatus {
  if (latestO2 < O2.critical || unresolvedCritical > 1) {
    return 'CRITICAL';
  }
  if (latestO2 < O2.degraded || latestPower < POWER.degraded || unresolvedCritical > 0) {
    return 'DEGRADED';
  }
  return 'NOMINAL';
}

export type Trend = '↑' | '↓' | '→';

function trend(latest: number, prev: number, delta: number): Trend {
  if (latest - prev > delta) return '↑';
  if (latest - prev < -delta) return '↓';
  return '→';
}

export function o2Trend(points: number[]): Trend {
  return trend(points[points.length - 1], points[points.length - TREND.lookback], TREND.o2Delta);
}

export function powerTrend(points: number[]): Trend {
  return trend(points[points.length - 1], points[points.length - TREND.lookback], TREND.powerDelta);
}

export function powerAverage(points: number[]): number {
  if (points.length === 0) return 0;
  let sum = 0;
  for (const p of points) sum += p;
  return sum / points.length;
}

export interface PowerBudget {
  pct: number;
  tone: Tone;
}

export function powerBudget(latestPower: number): PowerBudget {
  const pct = Math.round((latestPower / POWER.budgetMax) * 100);
  let tone: Tone = 'ok';
  if (pct < POWER.budgetBadPct) tone = 'bad';
  else if (pct < POWER.budgetWarnPct) tone = 'warn';
  return { pct, tone };
}

export function o2Tone(latest: number): Tone {
  if (latest < O2.critical) return 'bad';
  if (latest < O2.degraded) return 'warn';
  return 'ok';
}

export function hullTempTone(latest: number): Tone {
  return latest > HULL.tempHigh || latest < HULL.tempLow ? 'warn' : 'ok';
}

export function hullIntegrityTone(latest: number): Tone {
  if (latest < HULL.integrityBad) return 'bad';
  if (latest < HULL.integrityWarn) return 'warn';
  return 'ok';
}
