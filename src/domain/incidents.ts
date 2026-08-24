// Incident ranking, filtering and counting. Pure, no React/DOM.
// Shared by the dashboard summary and the incident feed (was duplicated inline).
import { SEVERITY_COLOR } from '../config';
import type { Incident } from '../api/types';
import type { Tone } from './tone';

export const SEVERITY_RANK: Record<string, number> = { critical: 0, warning: 1, info: 2 };

function rankOf(severity: string): number {
  return SEVERITY_RANK[severity] !== undefined ? SEVERITY_RANK[severity] : 3;
}

// Most severe first; within a severity, newer (later timestamp) first.
export function sortBySeverity(items: Incident[]): Incident[] {
  return [...items].sort((a, b) => {
    const ra = rankOf(a.severity);
    const rb = rankOf(b.severity);
    if (ra !== rb) return ra - rb;
    return a.timestamp < b.timestamp ? 1 : -1;
  });
}

export function visibleIncidents(items: Incident[], showResolved: boolean): Incident[] {
  return items.filter((i) => showResolved || !i.resolved);
}

export function unresolvedIncidents(items: Incident[]): Incident[] {
  return items.filter((i) => !i.resolved);
}

export function topIncident(items: Incident[]): Incident | null {
  const sorted = sortBySeverity(unresolvedIncidents(items));
  return sorted.length > 0 ? sorted[0] : null;
}

export interface IncidentCounts {
  unresolvedCritical: number;
  unresolvedWarning: number;
  resolvedToday: number;
}

export function countIncidents(items: Incident[], todayPrefix: string): IncidentCounts {
  let unresolvedCritical = 0;
  let unresolvedWarning = 0;
  let resolvedToday = 0;
  for (const inc of items) {
    if (!inc.resolved && inc.severity === 'critical') unresolvedCritical++;
    else if (!inc.resolved && inc.severity === 'warning') unresolvedWarning++;
    else if (inc.resolved && inc.timestamp.indexOf(todayPrefix) === 0) resolvedToday++;
  }
  return { unresolvedCritical, unresolvedWarning, resolvedToday };
}

export function incidentsTone(counts: IncidentCounts): Tone {
  if (counts.unresolvedCritical > 0) return 'bad';
  if (counts.unresolvedWarning > 0) return 'warn';
  return 'ok';
}

export function severityColorFor(severity: string): string {
  if (severity === 'critical') return SEVERITY_COLOR.critical;
  if (severity === 'warning') return SEVERITY_COLOR.warning;
  if (severity === 'info') return SEVERITY_COLOR.info;
  return SEVERITY_COLOR.default;
}
