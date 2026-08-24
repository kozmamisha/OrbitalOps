// Resupply countdown math. Pure, no React/DOM.
import { RESUPPLY } from '../config';
import type { Tone } from './tone';

const DAY_MS = 1000 * 60 * 60 * 24;
const HOUR_MS = 1000 * 60 * 60;

export interface ResupplyCountdown {
  daysLeft: number;
  hoursLeft: number;
  label: string;
  tone: Tone;
}

export function resupplyCountdown(nextIso: string, nowIso: string): ResupplyCountdown {
  const msLeft = new Date(nextIso).getTime() - new Date(nowIso).getTime();
  const daysLeft = Math.floor(msLeft / DAY_MS);
  const hoursLeft = Math.floor((msLeft % DAY_MS) / HOUR_MS);
  let label = daysLeft + 'd ' + hoursLeft + 'h';
  let tone: Tone = 'ok';
  if (daysLeft < RESUPPLY.badDays) {
    tone = 'bad';
    label = label + ' ⚠';
  } else if (daysLeft < RESUPPLY.warnDays) {
    tone = 'warn';
  }
  return { daysLeft, hoursLeft, label, tone };
}
