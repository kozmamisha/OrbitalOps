import { test, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import Dashboard from './Dashboard';
import { useDashboardData, type DashboardData } from '../hooks/useDashboardData';
import type { CrewResponse, IncidentsResponse, Station, TelemetryResponse } from '../api/types';

vi.mock('../hooks/useDashboardData');
const mockHook = vi.mocked(useDashboardData);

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
  updated: '',
  intervalMinutes: 10,
  series: {
    o2: { label: 'O2', unit: '%', points: [20.2, 20.0, 20.3, 20.4] },
    power: { label: 'Power', unit: 'kW', points: [80, 81, 83, 85] },
    hullTemp: { label: 'Temp', unit: '°C', points: [10, 12, 20, 23] },
    hullIntegrity: { label: 'Integrity', unit: '%', points: [99.2, 99.0, 98.8, 98.7] },
  },
};
const crew: CrewResponse = {
  updated: '',
  members: [{ id: '1', name: 'Bob', role: 'Eng', shift: 'alpha', onDuty: true, heartRate: 60, sleepHours: 7.2, missionDay: 1 }],
};
const incidents: IncidentsResponse = {
  updated: '',
  items: [{ id: 'INC-1', severity: 'critical', system: 'ls', title: 'Scrubber', timestamp: '2036-07-11T07:00:00Z', resolved: false, assignee: 'a' }],
};

function ready(overrides: Partial<DashboardData> = {}): DashboardData {
  return { station, telemetry, crew, incidents, loading: false, error: '', lastSync: '09:00:00', reload: vi.fn(), ...overrides };
}

beforeEach(() => {
  mockHook.mockReset();
  cleanup();
});

test('shows the uplink spinner while loading with no station yet', () => {
  mockHook.mockReturnValue(ready({ station: null, loading: true }));
  render(<Dashboard />);
  expect(screen.getByText(/Establishing uplink/i)).toBeTruthy();
});

test('shows the error state with a retry that reloads', () => {
  const reload = vi.fn();
  mockHook.mockReturnValue(ready({ error: 'uplink lost', reload }));
  render(<Dashboard />);
  expect(screen.getByText('uplink lost')).toBeTruthy();
  fireEvent.click(screen.getByText('Retry uplink'));
  expect(reload).toHaveBeenCalled();
});

test('renders header, status pill, alert banner and tiles from the model', () => {
  mockHook.mockReturnValue(ready());
  render(<Dashboard />);
  expect(screen.getByText('ISS Kruger-60')).toBeTruthy();
  expect(screen.getByText('DEGRADED')).toBeTruthy(); // 1 unresolved critical → degraded
  expect(screen.getByText(/INC-1: Scrubber/)).toBeTruthy(); // alert banner
  expect(screen.getByText('O2 Level')).toBeTruthy();
  expect(screen.getByText('20.4')).toBeTruthy();
  expect(screen.getByText('Shift Board')).toBeTruthy();
});
