// Data models for the station API. Every payload served from public/api/ has a
// complete interface here — the fetch client is generic over these types.

export type ApiPath = 'station' | 'telemetry' | 'crew' | 'incidents' | 'fuel';

export interface Station {
  id: string;
  name: string;
  orbit: string;
  inclinationDeg: number;
  velocityKms: number;
  crewCapacity: number;
  crewOnboard: number;
  commissioned: string;
  nextResupply: string;
  daysInService: number;
}

export type Severity = 'critical' | 'warning' | 'info';

export interface TelemetrySeries {
  label: string;
  unit: string;
  points: number[];
}

export interface TelemetryResponse {
  updated: string;
  intervalMinutes: number;
  series: {
    o2: TelemetrySeries;
    power: TelemetrySeries;
    hullTemp: TelemetrySeries;
    hullIntegrity: TelemetrySeries;
  };
}

export type TelemetrySeriesKey = keyof TelemetryResponse['series'];

export interface CrewMember {
  id: string;
  name: string;
  role: string;
  shift: string;
  onDuty: boolean;
  heartRate: number;
  sleepHours: number;
  missionDay: number;
}

export interface CrewResponse {
  updated: string;
  members: CrewMember[];
}

export interface Incident {
  id: string;
  severity: Severity;
  system: string;
  title: string;
  timestamp: string;
  resolved: boolean;
  assignee: string;
}

export interface IncidentsResponse {
  updated: string;
  items: Incident[];
}

export interface FuelTank {
  id: string;
  type: string;
  capacityKg: number;
  currentKg: number;
}

export interface FuelResponse {
  updated: string;
  tanks: FuelTank[];
  dailyConsumptionKg: number;
}
