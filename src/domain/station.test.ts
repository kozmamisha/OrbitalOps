import { test, expect, describe } from 'vitest';
import {
  computeStatus,
  hullIntegrityTone,
  hullTempTone,
  o2Tone,
  o2Trend,
  powerAverage,
  powerBudget,
  powerTrend,
} from './station';

describe('computeStatus', () => {
  test('critical when O2 below 19.5', () => {
    expect(computeStatus({ latestO2: 19.4, latestPower: 80, unresolvedCritical: 0 })).toBe('CRITICAL');
  });
  test('critical when more than one unresolved critical incident', () => {
    expect(computeStatus({ latestO2: 20.5, latestPower: 80, unresolvedCritical: 2 })).toBe('CRITICAL');
  });
  test('degraded at the 19.9 boundary', () => {
    expect(computeStatus({ latestO2: 19.5, latestPower: 80, unresolvedCritical: 0 })).toBe('DEGRADED');
    expect(computeStatus({ latestO2: 19.89, latestPower: 80, unresolvedCritical: 0 })).toBe('DEGRADED');
  });
  test('degraded when power under 50 or one unresolved critical', () => {
    expect(computeStatus({ latestO2: 21, latestPower: 49, unresolvedCritical: 0 })).toBe('DEGRADED');
    expect(computeStatus({ latestO2: 21, latestPower: 80, unresolvedCritical: 1 })).toBe('DEGRADED');
  });
  test('nominal when everything is healthy', () => {
    expect(computeStatus({ latestO2: 20.4, latestPower: 85, unresolvedCritical: 0 })).toBe('NOMINAL');
  });
});

describe('trends', () => {
  test('o2 trend up/flat/down around ±0.15', () => {
    expect(o2Trend([0, 0, 0, 20.0, 20.0, 20.0, 20.2])).toBe('↑');
    expect(o2Trend([0, 0, 0, 20.0, 20.0, 20.0, 20.0])).toBe('→');
    expect(o2Trend([0, 0, 0, 20.2, 20.0, 20.0, 20.0])).toBe('↓');
  });
  test('power trend up/flat/down around ±2', () => {
    expect(powerTrend([0, 0, 0, 70, 70, 70, 73])).toBe('↑');
    expect(powerTrend([0, 0, 0, 70, 70, 70, 71])).toBe('→');
    expect(powerTrend([0, 0, 0, 73, 70, 70, 70])).toBe('↓');
  });
});

test('powerAverage averages the series and handles empty', () => {
  expect(powerAverage([10, 20, 30])).toBe(20);
  expect(powerAverage([])).toBe(0);
});

describe('powerBudget', () => {
  test('ok / warn / bad thresholds against a 90 kW baseline', () => {
    expect(powerBudget(85)).toEqual({ pct: 94, tone: 'ok' });
    expect(powerBudget(60)).toEqual({ pct: 67, tone: 'warn' });
    expect(powerBudget(40)).toEqual({ pct: 44, tone: 'bad' });
  });
});

describe('tones', () => {
  test('o2Tone', () => {
    expect(o2Tone(19.4)).toBe('bad');
    expect(o2Tone(19.7)).toBe('warn');
    expect(o2Tone(20.5)).toBe('ok');
  });
  test('hullTempTone warns outside -30..40', () => {
    expect(hullTempTone(41)).toBe('warn');
    expect(hullTempTone(-31)).toBe('warn');
    expect(hullTempTone(20)).toBe('ok');
  });
  test('hullIntegrityTone', () => {
    expect(hullIntegrityTone(97.9)).toBe('bad');
    expect(hullIntegrityTone(98.5)).toBe('warn');
    expect(hullIntegrityTone(99.2)).toBe('ok');
  });
});
