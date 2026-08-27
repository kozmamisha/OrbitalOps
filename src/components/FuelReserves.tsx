import { useApiResource } from '../hooks/useApiResource';
import Panel from './Panel';
import { daysOfFuelRemaining, fuelTone, tankFillPct, totalFuelKg } from '../domain/fuel';
import { toneClass } from '../domain/tone';
import type { FuelResponse, FuelTank } from '../api/types';

export default function FuelReserves() {
  const { data, loading, error, reload } = useApiResource<FuelResponse>('fuel');
  return (
    <Panel title="Fuel Reserves" loading={loading} error={error} loadingText="Loading fuel reserves…" onRetry={reload}>
      {data && <FuelBody fuel={data} />}
    </Panel>
  );
}

function FuelBody({ fuel }: { fuel: FuelResponse }) {
  const days = daysOfFuelRemaining(fuel);
  const daysLabel = Number.isFinite(days) ? String(Math.floor(days)) : '∞';
  return (
    <>
      <h2>Fuel Reserves</h2>
      <div className="fuel-summary">
        <div className="fuel-metric">
          <span className={'fuel-metric-value ' + toneClass(fuelTone(days))}>{daysLabel}</span>
          <span className="fuel-metric-label">days remaining</span>
        </div>
        <div className="fuel-metric">
          <span className="fuel-metric-value">{totalFuelKg(fuel.tanks)} kg</span>
          <span className="fuel-metric-label">total reserves</span>
        </div>
        <div className="fuel-metric">
          <span className="fuel-metric-value">{fuel.dailyConsumptionKg} kg/day</span>
          <span className="fuel-metric-label">consumption</span>
        </div>
      </div>
      <ul className="fuel-list">
        {fuel.tanks.map((t) => (
          <FuelTankRow key={t.id} tank={t} />
        ))}
      </ul>
    </>
  );
}

function FuelTankRow({ tank }: { tank: FuelTank }) {
  const pct = tankFillPct(tank);
  return (
    <li className="fuel-row">
      <div className="fuel-tank-main">
        <span className="fuel-tank-name">{tank.id}</span>
        <span className="fuel-tank-type">{tank.type}</span>
      </div>
      <div className="fuel-bar">
        <div className="fuel-bar-fill" style={{ width: pct + '%' }} />
      </div>
      <span className="fuel-tank-kg">
        {tank.currentKg}/{tank.capacityKg} kg · {pct}%
      </span>
    </li>
  );
}
