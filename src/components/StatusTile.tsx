import type { CSSProperties } from 'react';
import type { TileVM } from '../domain/dashboardView';
import { toneClass } from '../domain/tone';

export default function StatusTile({ tile }: { tile: TileVM }) {
  const valueStyle: CSSProperties | undefined = tile.valueFontSize ? { fontSize: tile.valueFontSize } : undefined;
  return (
    <div className={'tile ' + toneClass(tile.tone)}>
      <div className="tile-label">{tile.label}</div>
      <div className="tile-value" style={valueStyle}>
        {tile.value}
        {tile.unit && <span className="tile-unit">{tile.unit}</span>}
        {tile.trend && <span className="tile-trend">{tile.trend}</span>}
      </div>
      <div className="tile-sub">{tile.sub}</div>
    </div>
  );
}
