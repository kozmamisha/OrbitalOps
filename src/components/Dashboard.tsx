import { useDashboardData } from '../hooks/useDashboardData';
import { buildDashboard } from '../domain/dashboardView';
import DashboardHeader from './DashboardHeader';
import AlertBanner from './AlertBanner';
import StatusTile from './StatusTile';

// The mission control view: a thin composition over the dashboard data hook,
// the view-model builder (src/domain), and focused presentational components.
export default function Dashboard() {
  const { station, telemetry, crew, incidents, loading, error, lastSync, reload } = useDashboardData();

  if (loading && !station) {
    return (
      <div className="dashboard dashboard-loading">
        <div className="spinner" />
        <p>Establishing uplink to ISS Kruger-60…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard dashboard-error">
        <h1>⚠ Uplink lost</h1>
        <p>{error}</p>
        <button onClick={reload}>Retry uplink</button>
      </div>
    );
  }

  if (!station || !telemetry || !crew || !incidents) {
    return null;
  }

  const model = buildDashboard(station, telemetry, crew, incidents);

  return (
    <div className="dashboard">
      <DashboardHeader station={station} lastSync={lastSync} status={model.status} statusColor={model.statusColor} />
      <AlertBanner status={model.status} statusColor={model.statusColor} topIncident={model.topIncident} o2Breach={model.o2Breach} />
      <div className="tiles">
        {model.tiles.map((tile) => (
          <StatusTile key={tile.label} tile={tile} />
        ))}
      </div>
    </div>
  );
}
