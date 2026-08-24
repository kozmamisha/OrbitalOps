import { test, expect } from 'vitest';
import { formatShortDate, formatTimestamp } from './format';

test('formatTimestamp renders "Mon D, HH:MM UTC" with zero-padding', () => {
  expect(formatTimestamp('2036-07-11T07:42:00Z')).toBe('Jul 11, 07:42 UTC');
  expect(formatTimestamp('2036-01-05T09:03:00Z')).toBe('Jan 5, 09:03 UTC');
});

test('formatShortDate renders the compact "Mon D HH:MMz" form', () => {
  expect(formatShortDate('2036-07-11T07:42:00Z')).toBe('Jul 11 07:42z');
  expect(formatShortDate('2031-04-12T00:00:00Z')).toBe('Apr 12 00:00z');
});
