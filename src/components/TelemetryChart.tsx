import { useState } from 'react';
import { useApiResource } from '../hooks/useApiResource';
import Panel from './Panel';
import { downsample, seriesStats, sparklineCoords } from '../domain/telemetry';
import { CHART_STROKE, O2, SPARKLINE_MAX_POINTS } from '../config';
import type { TelemetryResponse, TelemetrySeriesKey } from '../api/types';

const CHART_W = 320;
const CHART_H = 80;

export default function TelemetryChart() {
  const { data, loading, error, reload } = useApiResource<TelemetryResponse>('telemetry');
  const [selected, setSelected] = useState<TelemetrySeriesKey>('o2');
  return (
    <Panel title="Telemetry" loading={loading} error={error} loadingText="Loading telemetry…" onRetry={reload}>
      {data && <TelemetryBody data={data} selected={selected} onSelect={setSelected} />}
    </Panel>
  );
}

interface BodyProps {
  data: TelemetryResponse;
  selected: TelemetrySeriesKey;
  onSelect: (key: TelemetrySeriesKey) => void;
}

function TelemetryBody({ data, selected, onSelect }: BodyProps) {
  const series = data.series[selected];
  const points = downsample(series.points, SPARKLINE_MAX_POINTS);
  const { min, max, latest } = seriesStats(points);
  const coords = sparklineCoords(points, CHART_W, CHART_H);
  const breach = selected === 'o2' && latest < O2.critical;
  const keys = Object.keys(data.series) as TelemetrySeriesKey[];

  return (
    <>
      <h2>Telemetry</h2>
      <div className="chart-tabs">
        {keys.map((key) => (
          <button
            key={key}
            className={key === selected ? 'chart-tab chart-tab-active' : 'chart-tab'}
            onClick={() => onSelect(key)}
          >
            {data.series[key].label}
          </button>
        ))}
      </div>
      <div className="chart-body">
        <svg viewBox={'0 0 ' + CHART_W + ' ' + CHART_H} className="sparkline" preserveAspectRatio="none">
          <polyline points={coords} fill="none" stroke={breach ? CHART_STROKE.breach : CHART_STROKE.normal} strokeWidth="2" />
        </svg>
        <div className="chart-stats">
          <span>
            latest <strong>{latest.toFixed(1)}</strong> {series.unit}
          </span>
          <span>min {min.toFixed(1)}</span>
          <span>max {max.toFixed(1)}</span>
          {breach && <span className="chart-breach">below floor!</span>}
        </div>
      </div>
    </>
  );
}
