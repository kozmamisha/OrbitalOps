import { test, expect } from 'vitest';
import { downsample, latestOf, seriesStats, sparklineCoords } from './telemetry';

test('latestOf returns the last point', () => {
  expect(latestOf([1, 2, 3])).toBe(3);
});

test('downsample passes through when already small enough', () => {
  const pts = [1, 2, 3, 4];
  expect(downsample(pts, 4)).toBe(pts);
  expect(downsample(pts, 10)).toBe(pts);
});

test('downsample bucket-averages a longer series', () => {
  const out = downsample([0, 10, 20, 30, 40, 50], 3);
  expect(out).toEqual([5, 25, 45]);
});

test('downsample handles a single target bucket', () => {
  expect(downsample([2, 4, 6], 1)).toEqual([4]);
});

test('seriesStats reports min, max, latest and non-zero range', () => {
  expect(seriesStats([3, 1, 4, 1, 5])).toEqual({ min: 1, max: 5, latest: 5, range: 4 });
  expect(seriesStats([7, 7, 7]).range).toBe(1); // flat series → range coerced to 1
});

test('sparklineCoords yields one coord pair per point, x increasing', () => {
  const coords = sparklineCoords([0, 5, 10], 100, 80).split(' ');
  expect(coords).toHaveLength(3);
  const xs = coords.map((c) => Number(c.split(',')[0]));
  expect(xs[0]).toBeLessThan(xs[1]);
  expect(xs[1]).toBeLessThan(xs[2]);
  expect(xs[0]).toBe(0);
  expect(xs[2]).toBe(100);
});
