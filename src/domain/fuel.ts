// Fuel reserves math. Pure, no React/DOM.
import { FUEL } from '../config';
import type { FuelResponse, FuelTank } from '../api/types';
import type { Tone } from './tone';

export function totalFuelKg(tanks: FuelTank[]): number {
  let sum = 0;
  for (const t of tanks) sum += t.currentKg;
  return sum;
}

export function totalCapacityKg(tanks: FuelTank[]): number {
  let sum = 0;
  for (const t of tanks) sum += t.capacityKg;
  return sum;
}

// Days of fuel remaining = total reserves across all tanks / daily consumption.
export function daysOfFuelRemaining(fuel: FuelResponse): number {
  if (fuel.dailyConsumptionKg <= 0) return Infinity;
  return totalFuelKg(fuel.tanks) / fuel.dailyConsumptionKg;
}

// Fill fraction of one tank as a whole-number percent (0 when capacity is 0).
export function tankFillPct(tank: FuelTank): number {
  if (tank.capacityKg <= 0) return 0;
  return Math.round((tank.currentKg / tank.capacityKg) * 100);
}

export function fuelTone(days: number): Tone {
  if (days < FUEL.criticalDays) return 'bad';
  if (days < FUEL.warnDays) return 'warn';
  return 'ok';
}
