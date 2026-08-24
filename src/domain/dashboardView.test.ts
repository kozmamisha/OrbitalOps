import { test, expect } from 'vitest';
import { buildDashboard } from './dashboardView';
import type { CrewResponse, IncidentsResponse, Station, TelemetryResponse } from '../api/types';

// Mirrors the shipped public/api datasets so the view-model is pinned to the
// exact values the pre-refactor Dashboard rendered.
const station: Station = {
  id: 'kruger-60',
  name: 'ISS Kruger-60',
  orbit: 'LEO 412 km',
  inclinationDeg: 51.6,
  velocityKms: 7.66,
  crewCapacity: 8,
  crewOnboard: 6,
  commissioned: '2031-04-12',
  nextResupply: '2036-08-02T14:30:00Z',
  daysInService: 1916,
};

const telemetry: TelemetryResponse = {
  updated: '2036-07-11T09:00:00Z',
  intervalMinutes: 10,
  series: {
    o2: { label: 'O2', unit: '%', points: [20.9, 20.3, 20.1, 20.2, 19.9, 19.8, 20.0, 19.7, 19.6, 19.8, 19.9, 20.1, 20.2, 20.0, 20.3, 20.4] },
    power: { label: 'Power', unit: 'kW', points: [84, 74, 66, 58, 52, 47, 51, 56, 62, 68, 73, 78, 81, 83, 85] },
    hullTemp: { label: 'Temp', unit: '°C', points: [-12, 24, 31, 22, 5, -10, -16, -8, 6, 19, 23] },
    hullIntegrity: { label: 'Integrity', unit: '%', points: [99.2, 99.1, 99.0, 98.9, 98.8, 98.7] },
  },
};

const crew: CrewResponse = {
  updated: '2036-07-11T09:00:00Z',
  members: [
    { id: 'cdr-01', name: 'Yuki Tanaka', role: 'Commander', shift: 'alpha', onDuty: true, heartRate: 64, sleepHours: 7.2, missionDay: 148 },
    { id: 'flt-02', name: 'Marcus Webb', role: 'Flight Engineer', shift: 'alpha', onDuty: true, heartRate: 71, sleepHours: 6.8, missionDay: 148 },
    { id: 'sci-03', name: 'Elena Petrova', role: 'Science Officer', shift: 'beta', onDuty: false, heartRate: 58, sleepHours: 8.1, missionDay: 92 },
    { id: 'med-04', name: 'Amara Okafor', role: 'Medical Officer', shift: 'beta', onDuty: false, heartRate: 61, sleepHours: 7.9, missionDay: 92 },
    { id: 'eng-05', name: 'Lars Eriksen', role: 'Systems Engineer', shift: 'gamma', onDuty: true, heartRate: 77, sleepHours: 5.4, missionDay: 233 },
    { id: 'bot-06', name: 'Priya Sharma', role: 'Payload Specialist', shift: 'gamma', onDuty: false, heartRate: 66, sleepHours: 7.5, missionDay: 233 },
  ],
};

const incidents: IncidentsResponse = {
  updated: '2036-07-11T09:00:00Z',
  items: [
    { id: 'INC-2107', severity: 'critical', system: 'life-support', title: 'CO2 scrubber', timestamp: '2036-07-11T07:42:00Z', resolved: false, assignee: 'eng-05' },
    { id: 'INC-2106', severity: 'warning', system: 'power', title: 'Solar array', timestamp: '2036-07-11T05:15:00Z', resolved: false, assignee: 'flt-02' },
    { id: 'INC-2104', severity: 'warning', system: 'thermal', title: 'Radiator', timestamp: '2036-07-10T18:47:00Z', resolved: false, assignee: 'eng-05' },
    { id: 'INC-2102', severity: 'critical', system: 'hull', title: 'MMOD strike', timestamp: '2036-07-09T11:58:00Z', resolved: true, assignee: 'cdr-01' },
    { id: 'INC-2100', severity: 'warning', system: 'life-support', title: 'Water reclamation', timestamp: '2036-07-08T16:12:00Z', resolved: false, assignee: 'med-04' },
  ],
};

test('buildDashboard reproduces the shipped snapshot', () => {
  const model = buildDashboard(station, telemetry, crew, incidents);

  expect(model.status).toBe('DEGRADED');
  expect(model.statusColor).toBe('#ffb020');
  expect(model.o2Breach).toBe(false);
  expect(model.topIncident?.id).toBe('INC-2107');

  const byLabel = Object.fromEntries(model.tiles.map((t) => [t.label, t]));
  expect(byLabel['O2 Level']).toMatchObject({ value: '20.4', unit: '%', trend: '↑', tone: 'ok' });
  expect(byLabel['Power Output']).toMatchObject({ value: '85', unit: 'kW', tone: 'ok' });
  expect(byLabel['Hull Temp']).toMatchObject({ value: '23', tone: 'ok' });
  expect(byLabel['Hull Integrity']).toMatchObject({ value: '98.7', tone: 'warn' });
  expect(byLabel['Open Incidents']).toMatchObject({ value: '4', sub: '1 critical · 3 warning · 0 resolved today', tone: 'bad' });
  expect(byLabel['Next Resupply']).toMatchObject({ value: '22d 5h', tone: 'ok', valueFontSize: 24 });
  expect(byLabel['Crew Rest']).toMatchObject({ value: '7.2', tone: 'ok' });
  expect(byLabel['Shift Board']).toMatchObject({ value: 'α 2 · β 2 · γ 2', tone: 'ok' });
});
