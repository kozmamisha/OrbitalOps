import { test, expect } from 'vitest';
import { daysOfFuelRemaining, fuelTone, tankFillPct, totalCapacityKg, totalFuelKg } from './fuel';
import type { FuelResponse, FuelTank } from '../api/types';

function tank(partial: Partial<FuelTank>): FuelTank {
  return { id: 't', type: 'hydrazine', capacityKg: 1000, currentKg: 500, ...partial };
}

const fuel: FuelResponse = {
  updated: '2036-07-11T09:00:00Z',
  tanks: [
    tank({ id: 'main-a', capacityKg: 1200, currentKg: 830 }),
    tank({ id: 'main-b', capacityKg: 1200, currentKg: 764 }),
    tank({ id: 'rcs', type: 'cold-gas', capacityKg: 300, currentKg: 211 }),
  ],
  dailyConsumptionKg: 14.2,
};

test('totalFuelKg sums current across tanks', () => {
  expect(totalFuelKg(fuel.tanks)).toBe(1805);
  expect(totalFuelKg([])).toBe(0);
});

test('totalCapacityKg sums capacity across tanks', () => {
  expect(totalCapacityKg(fuel.tanks)).toBe(2700);
});

test('daysOfFuelRemaining = total reserves / daily consumption', () => {
  expect(daysOfFuelRemaining(fuel)).toBeCloseTo(1805 / 14.2, 5);
});

test('daysOfFuelRemaining guards a zero/negative consumption rate', () => {
  expect(daysOfFuelRemaining({ ...fuel, dailyConsumptionKg: 0 })).toBe(Infinity);
});

test('tankFillPct rounds the fill fraction and handles zero capacity', () => {
  expect(tankFillPct(tank({ capacityKg: 1200, currentKg: 830 }))).toBe(69); // 69.17% → 69
  expect(tankFillPct(tank({ capacityKg: 0, currentKg: 5 }))).toBe(0);
});

test('fuelTone thresholds: bad < 30, warn < 60, else ok', () => {
  expect(fuelTone(29)).toBe('bad');
  expect(fuelTone(30)).toBe('warn');
  expect(fuelTone(59)).toBe('warn');
  expect(fuelTone(60)).toBe('ok');
  expect(fuelTone(127)).toBe('ok');
});
