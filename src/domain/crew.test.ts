import { test, expect } from 'vitest';
import { averageSleep, partitionByDuty, shiftCounts, sleepTone, sortCrew } from './crew';
import type { CrewMember } from '../api/types';

function member(partial: Partial<CrewMember>): CrewMember {
  return {
    id: 'x',
    name: 'Zed',
    role: 'Engineer',
    shift: 'alpha',
    onDuty: false,
    heartRate: 60,
    sleepHours: 7,
    missionDay: 1,
    ...partial,
  };
}

const crew: CrewMember[] = [
  member({ id: '1', name: 'Bob', shift: 'alpha', onDuty: true, sleepHours: 6 }),
  member({ id: '2', name: 'Ann', shift: 'alpha', onDuty: false, sleepHours: 8 }),
  member({ id: '3', name: 'Cy', shift: 'beta', onDuty: true, sleepHours: 7 }),
];

test('partitionByDuty splits on/off duty', () => {
  const { onDuty, offDuty } = partitionByDuty(crew);
  expect(onDuty.map((m) => m.id)).toEqual(['1', '3']);
  expect(offDuty.map((m) => m.id)).toEqual(['2']);
});

test('shiftCounts tallies per shift', () => {
  expect(shiftCounts(crew)).toEqual({ alpha: 2, beta: 1 });
});

test('averageSleep rounds to one decimal and handles empty', () => {
  expect(averageSleep(crew)).toBe(7); // (6+8+7)/3 = 7
  expect(averageSleep([member({ sleepHours: 6.8 }), member({ sleepHours: 7.9 })])).toBe(7.4);
  expect(averageSleep([])).toBe(0);
});

test('sortCrew puts on-duty first, then alphabetical', () => {
  expect(sortCrew(crew).map((m) => m.name)).toEqual(['Bob', 'Cy', 'Ann']);
});

test('sleepTone thresholds', () => {
  expect(sleepTone(5.4)).toBe('bad');
  expect(sleepTone(6.5)).toBe('warn');
  expect(sleepTone(7.2)).toBe('ok');
});
