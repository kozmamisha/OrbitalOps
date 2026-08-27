import { test, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import CrewPanel from './CrewPanel';
import TelemetryChart from './TelemetryChart';
import IncidentFeed from './IncidentFeed';
import FuelReserves from './FuelReserves';
import { useApiResource } from '../hooks/useApiResource';
import type { CrewResponse, FuelResponse, IncidentsResponse, TelemetryResponse } from '../api/types';

vi.mock('../hooks/useApiResource');
const mockHook = vi.mocked(useApiResource);

function resolved<T>(data: T) {
  return { data, loading: false, error: '', reload: vi.fn() };
}

beforeEach(() => {
  mockHook.mockReset();
  cleanup();
});

const crew: CrewResponse = {
  updated: '',
  members: [
    { id: '1', name: 'Bob', role: 'Eng', shift: 'alpha', onDuty: true, heartRate: 60, sleepHours: 7, missionDay: 1 },
    { id: '2', name: 'Ann', role: 'Sci', shift: 'beta', onDuty: false, heartRate: 55, sleepHours: 8, missionDay: 2 },
  ],
};

const telemetry: TelemetryResponse = {
  updated: '',
  intervalMinutes: 10,
  series: {
    o2: { label: 'O2', unit: '%', points: [19.4, 19.3] },
    power: { label: 'Power', unit: 'kW', points: [80, 82] },
    hullTemp: { label: 'Temp', unit: '°C', points: [10, 12] },
    hullIntegrity: { label: 'Integrity', unit: '%', points: [99, 99] },
  },
};

const incidents: IncidentsResponse = {
  updated: '',
  items: [
    { id: 'INC-1', severity: 'critical', system: 'ls', title: 'Scrubber', timestamp: '2036-07-11T07:00:00Z', resolved: false, assignee: 'a' },
    { id: 'INC-2', severity: 'info', system: 'comms', title: 'Handover', timestamp: '2036-07-10T22:00:00Z', resolved: true, assignee: 'b' },
  ],
};

test('CrewPanel renders sorted roster (on-duty first)', () => {
  mockHook.mockReturnValue(resolved(crew));
  render(<CrewPanel />);
  const names = screen.getAllByText(/Bob|Ann/).map((n) => n.textContent);
  expect(names).toEqual(['Bob', 'Ann']);
  expect(screen.getByText('Eng · shift alpha')).toBeTruthy();
});

test('Panel shows loading then error state with a working retry', () => {
  const reload = vi.fn();
  mockHook.mockReturnValue({ data: null, loading: true, error: '', reload });
  const { rerender } = render(<CrewPanel />);
  expect(screen.getByText('Loading crew roster…')).toBeTruthy();

  mockHook.mockReturnValue({ data: null, loading: false, error: 'uplink down', reload });
  rerender(<CrewPanel />);
  expect(screen.getByText('⚠ uplink down')).toBeTruthy();
  fireEvent.click(screen.getByText('Retry'));
  expect(reload).toHaveBeenCalled();
});

test('TelemetryChart renders the O2 sparkline and flags a floor breach', () => {
  mockHook.mockReturnValue(resolved(telemetry));
  render(<TelemetryChart />);
  expect(screen.getByText('below floor!')).toBeTruthy();
  // switch tabs → breach clears for a non-O2 series
  fireEvent.click(screen.getByText('Power'));
  expect(screen.queryByText('below floor!')).toBeNull();
});

test('IncidentFeed lists unresolved incidents and toggles resolved', () => {
  mockHook.mockReturnValue(resolved(incidents));
  render(<IncidentFeed />);
  expect(screen.getByText('INC-1 · Scrubber')).toBeTruthy();
  expect(screen.queryByText('INC-2 · Handover')).toBeNull();
  fireEvent.click(screen.getByLabelText('show resolved'));
  expect(screen.getByText('INC-2 · Handover')).toBeTruthy();
});

test('IncidentFeed shows the empty state when there is nothing to show', () => {
  mockHook.mockReturnValue(resolved<IncidentsResponse>({ updated: '', items: [] }));
  render(<IncidentFeed />);
  expect(screen.getByText('No incidents to show.')).toBeTruthy();
});

const fuel: FuelResponse = {
  updated: '',
  tanks: [
    { id: 'main-a', type: 'hydrazine', capacityKg: 1200, currentKg: 830 },
    { id: 'main-b', type: 'hydrazine', capacityKg: 1200, currentKg: 764 },
    { id: 'rcs', type: 'cold-gas', capacityKg: 300, currentKg: 211 },
  ],
  dailyConsumptionKg: 14.2,
};

test('FuelReserves renders days remaining, totals and per-tank rows', () => {
  mockHook.mockReturnValue(resolved(fuel));
  render(<FuelReserves />);
  expect(screen.getByText('127')).toBeTruthy(); // floor(1805 / 14.2)
  expect(screen.getByText('1805 kg')).toBeTruthy();
  expect(screen.getByText('14.2 kg/day')).toBeTruthy();
  expect(screen.getByText('main-a')).toBeTruthy();
  expect(screen.getByText('830/1200 kg · 69%')).toBeTruthy();
  expect(screen.getByText('rcs')).toBeTruthy();
});
