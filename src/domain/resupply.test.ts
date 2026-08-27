import { test, expect } from 'vitest';
import { resupplyCountdown } from './resupply';

const NOW = '2036-07-11T09:00:00Z';

test('computes days and hours remaining', () => {
  const c = resupplyCountdown('2036-08-02T14:30:00Z', NOW);
  expect(c.daysLeft).toBe(22);
  expect(c.hoursLeft).toBe(5);
  expect(c.label).toBe('22d 5h');
  expect(c.tone).toBe('ok');
});

test('warns inside 14 days', () => {
  const c = resupplyCountdown('2036-07-21T09:00:00Z', NOW);
  expect(c.tone).toBe('warn');
  expect(c.label).toBe('10d 0h');
});

test('flags critical inside 7 days and appends the warning glyph', () => {
  const c = resupplyCountdown('2036-07-14T09:00:00Z', NOW);
  expect(c.tone).toBe('bad');
  expect(c.daysLeft).toBe(3);
  expect(c.label).toContain('⚠');
});
