// Builds the dashboard view-model from raw API payloads. Pure, no React/DOM —
// keeps all the tile/status math out of the component and under unit test.
import { NOW_ISO, O2, STATUS_COLOR, TODAY_PREFIX } from '../config';
import type { CrewMember, CrewResponse, Incident, IncidentsResponse, Station, TelemetryResponse } from '../api/types';
import type { Tone } from './tone';
import {
  computeStatus,
  hullIntegrityTone,
  hullTempTone,
  o2Tone,
  o2Trend,
  powerAverage,
  powerBudget,
  powerTrend,
  type StationStatus,
} from './station';
import { averageSleep, partitionByDuty, shiftCounts, sleepTone } from './crew';
import { countIncidents, incidentsTone, topIncident, type IncidentCounts } from './incidents';
import { resupplyCountdown } from './resupply';
import { latestOf } from './telemetry';
import { formatShortDate } from './format';

export interface TileVM {
  label: string;
  value: string;
  unit?: string;
  trend?: string;
  sub: string;
  tone: Tone;
  valueFontSize?: number;
}

export interface DashboardModel {
  status: StationStatus;
  statusColor: string;
  topIncident: Incident | null;
  o2Breach: boolean;
  tiles: TileVM[];
}

function o2Tile(points: number[]): TileVM {
  const latest = latestOf(points);
  return {
    label: 'O2 Level',
    value: latest.toFixed(1),
    unit: '%',
    trend: o2Trend(points),
    sub: 'floor 19.5 · cabin nominal 20.9',
    tone: o2Tone(latest),
  };
}

function powerTile(points: number[]): TileVM {
  const latest = latestOf(points);
  const budget = powerBudget(latest);
  return {
    label: 'Power Output',
    value: String(latest),
    unit: 'kW',
    trend: powerTrend(points),
    sub: 'avg ' + powerAverage(points).toFixed(0) + ' kW · budget ' + budget.pct + '%',
    tone: budget.tone,
  };
}

function hullTempTile(points: number[]): TileVM {
  const latest = latestOf(points);
  return { label: 'Hull Temp', value: String(latest), unit: '°C', sub: 'day/night swing normal', tone: hullTempTone(latest) };
}

function integrityTile(points: number[]): TileVM {
  const latest = latestOf(points);
  return {
    label: 'Hull Integrity',
    value: latest.toFixed(1),
    unit: '%',
    sub: 'MMOD shielding rated to 97.0',
    tone: hullIntegrityTone(latest),
  };
}

function incidentsTile(counts: IncidentCounts): TileVM {
  return {
    label: 'Open Incidents',
    value: String(counts.unresolvedCritical + counts.unresolvedWarning),
    unit: 'open',
    sub: counts.unresolvedCritical + ' critical · ' + counts.unresolvedWarning + ' warning · ' + counts.resolvedToday + ' resolved today',
    tone: incidentsTone(counts),
  };
}

function resupplyTile(nextIso: string): TileVM {
  const c = resupplyCountdown(nextIso, NOW_ISO);
  return { label: 'Next Resupply', value: c.label, sub: formatShortDate(nextIso), tone: c.tone, valueFontSize: 24 };
}

function crewRestTile(members: CrewMember[]): TileVM {
  const avg = averageSleep(members);
  const parts = partitionByDuty(members);
  return {
    label: 'Crew Rest',
    value: String(avg),
    unit: 'h avg',
    sub: parts.onDuty.length + ' on duty · ' + parts.offDuty.length + ' off duty',
    tone: sleepTone(avg),
  };
}

function shiftTile(members: CrewMember[], commissioned: string): TileVM {
  const s = shiftCounts(members);
  return {
    label: 'Shift Board',
    value: 'α ' + (s['alpha'] || 0) + ' · β ' + (s['beta'] || 0) + ' · γ ' + (s['gamma'] || 0),
    sub: 'commissioned ' + formatShortDate(commissioned + 'T00:00:00Z'),
    tone: 'ok',
    valueFontSize: 20,
  };
}

export function buildDashboard(
  station: Station,
  telemetry: TelemetryResponse,
  crew: CrewResponse,
  incidents: IncidentsResponse
): DashboardModel {
  const series = telemetry.series;
  const latestO2 = latestOf(series.o2.points);
  const latestPower = latestOf(series.power.points);
  const counts = countIncidents(incidents.items, TODAY_PREFIX);
  const status = computeStatus({ latestO2, latestPower, unresolvedCritical: counts.unresolvedCritical });
  return {
    status,
    statusColor: STATUS_COLOR[status],
    topIncident: topIncident(incidents.items),
    o2Breach: latestO2 < O2.critical,
    tiles: [
      o2Tile(series.o2.points),
      powerTile(series.power.points),
      hullTempTile(series.hullTemp.points),
      integrityTile(series.hullIntegrity.points),
      incidentsTile(counts),
      resupplyTile(station.nextResupply),
      crewRestTile(crew.members),
      shiftTile(crew.members, station.commissioned),
    ],
  };
}
