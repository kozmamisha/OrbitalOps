// Composes the four dashboard resources behind the shared hook, adds polling and
// a "last sync" clock. Keeps Dashboard.tsx a thin composition.
import { useCallback, useEffect, useState } from 'react';
import { useApiResource } from './useApiResource';
import { POLL_INTERVAL_MS } from '../config';
import type { CrewResponse, IncidentsResponse, Station, TelemetryResponse } from '../api/types';

export interface DashboardData {
  station: Station | null;
  telemetry: TelemetryResponse | null;
  crew: CrewResponse | null;
  incidents: IncidentsResponse | null;
  loading: boolean;
  error: string;
  lastSync: string;
  reload: () => void;
}

function clock(): string {
  const now = new Date();
  const pad = (n: number): string => (n < 10 ? '0' + n : '' + n);
  return pad(now.getHours()) + ':' + pad(now.getMinutes()) + ':' + pad(now.getSeconds());
}

export function useDashboardData(): DashboardData {
  const poll = { pollMs: POLL_INTERVAL_MS };
  const station = useApiResource<Station>('station', poll);
  const telemetry = useApiResource<TelemetryResponse>('telemetry', poll);
  const crew = useApiResource<CrewResponse>('crew', poll);
  const incidents = useApiResource<IncidentsResponse>('incidents', poll);

  const loading = station.loading || telemetry.loading || crew.loading || incidents.loading;
  const error = station.error || telemetry.error || crew.error || incidents.error;

  const [lastSync, setLastSync] = useState('');
  useEffect(() => {
    if (station.data && telemetry.data && crew.data && incidents.data) {
      setLastSync(clock());
    }
  }, [station.data, telemetry.data, crew.data, incidents.data]);

  const reload = useCallback(() => {
    station.reload();
    telemetry.reload();
    crew.reload();
    incidents.reload();
  }, [station, telemetry, crew, incidents]);

  return {
    station: station.data,
    telemetry: telemetry.data,
    crew: crew.data,
    incidents: incidents.data,
    loading,
    error,
    lastSync,
    reload,
  };
}
