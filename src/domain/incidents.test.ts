import { test, expect, describe } from 'vitest';
import {
  countIncidents,
  incidentsTone,
  severityColorFor,
  sortBySeverity,
  topIncident,
  unresolvedIncidents,
  visibleIncidents,
} from './incidents';
import type { Incident } from '../api/types';

function inc(partial: Partial<Incident>): Incident {
  return {
    id: 'INC-0',
    severity: 'info',
    system: 'test',
    title: 'x',
    timestamp: '2036-07-11T00:00:00Z',
    resolved: false,
    assignee: 'a',
    ...partial,
  };
}

const sample: Incident[] = [
  inc({ id: 'A', severity: 'warning', timestamp: '2036-07-11T05:00:00Z' }),
  inc({ id: 'B', severity: 'critical', timestamp: '2036-07-11T01:00:00Z' }),
  inc({ id: 'C', severity: 'warning', timestamp: '2036-07-11T07:00:00Z' }),
  inc({ id: 'D', severity: 'info', timestamp: '2036-07-10T22:00:00Z', resolved: true }),
];

test('sortBySeverity: severity first, then newer timestamp within a tier', () => {
  const ids = sortBySeverity(sample).map((i) => i.id);
  expect(ids).toEqual(['B', 'C', 'A', 'D']);
});

test('sortBySeverity: unknown severity sinks to the bottom', () => {
  const items = [inc({ id: 'X', severity: 'mystery' as Incident['severity'] }), inc({ id: 'Y', severity: 'critical' })];
  expect(sortBySeverity(items).map((i) => i.id)).toEqual(['Y', 'X']);
});

test('visibleIncidents filters resolved unless asked', () => {
  expect(visibleIncidents(sample, false).map((i) => i.id)).toEqual(['A', 'B', 'C']);
  expect(visibleIncidents(sample, true)).toHaveLength(4);
});

test('unresolvedIncidents drops resolved', () => {
  expect(unresolvedIncidents(sample).every((i) => !i.resolved)).toBe(true);
});

test('countIncidents keys resolvedToday on the prefix', () => {
  expect(countIncidents(sample, '2036-07-11')).toEqual({
    unresolvedCritical: 1,
    unresolvedWarning: 2,
    resolvedToday: 0,
  });
  const resolvedTodayItem = [inc({ resolved: true, severity: 'info', timestamp: '2036-07-11T09:00:00Z' })];
  expect(countIncidents(resolvedTodayItem, '2036-07-11').resolvedToday).toBe(1);
});

test('topIncident returns most severe unresolved, or null', () => {
  expect(topIncident(sample)?.id).toBe('B');
  expect(topIncident([])).toBeNull();
  expect(topIncident([inc({ resolved: true })])).toBeNull();
});

test('incidentsTone', () => {
  expect(incidentsTone({ unresolvedCritical: 1, unresolvedWarning: 0, resolvedToday: 0 })).toBe('bad');
  expect(incidentsTone({ unresolvedCritical: 0, unresolvedWarning: 2, resolvedToday: 0 })).toBe('warn');
  expect(incidentsTone({ unresolvedCritical: 0, unresolvedWarning: 0, resolvedToday: 3 })).toBe('ok');
});

describe('severityColorFor', () => {
  test('maps known severities and falls back', () => {
    expect(severityColorFor('critical')).toBe('#ff4d4d');
    expect(severityColorFor('warning')).toBe('#ffb020');
    expect(severityColorFor('info')).toBe('#4da3ff');
    expect(severityColorFor('unknown')).toBe('#8892a6');
  });
});
