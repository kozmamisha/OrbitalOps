// Crew roster aggregation. Pure, no React/DOM.
import { SLEEP } from '../config';
import type { CrewMember } from '../api/types';
import type { Tone } from './tone';

export interface DutyPartition {
  onDuty: CrewMember[];
  offDuty: CrewMember[];
}

export function partitionByDuty(members: CrewMember[]): DutyPartition {
  const onDuty: CrewMember[] = [];
  const offDuty: CrewMember[] = [];
  for (const m of members) {
    (m.onDuty ? onDuty : offDuty).push(m);
  }
  return { onDuty, offDuty };
}

export function shiftCounts(members: CrewMember[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const m of members) {
    counts[m.shift] = (counts[m.shift] || 0) + 1;
  }
  return counts;
}

export function averageSleep(members: CrewMember[]): number {
  if (members.length === 0) return 0;
  let sum = 0;
  for (const m of members) sum += m.sleepHours;
  return Math.round((sum / members.length) * 10) / 10;
}

export function sortCrew(members: CrewMember[]): CrewMember[] {
  return [...members].sort((a, b) => {
    if (a.onDuty !== b.onDuty) return a.onDuty ? -1 : 1;
    return a.name < b.name ? -1 : 1;
  });
}

export function sleepTone(avg: number): Tone {
  if (avg < SLEEP.bad) return 'bad';
  if (avg < SLEEP.warn) return 'warn';
  return 'ok';
}
