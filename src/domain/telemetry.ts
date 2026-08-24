// Telemetry math: downsampling and sparkline geometry. Pure, no React/DOM.
import { SPARKLINE_MAX_POINTS } from '../config';

export function latestOf(points: number[]): number {
  return points[points.length - 1];
}

// Bucket-average a series down to at most maxPoints so sparklines stay readable.
export function downsample(points: number[], maxPoints: number = SPARKLINE_MAX_POINTS): number[] {
  if (points.length <= maxPoints) return points;
  const bucketSize = points.length / maxPoints;
  const result: number[] = [];
  for (let i = 0; i < maxPoints; i++) {
    const start = Math.floor(i * bucketSize);
    const end = Math.floor((i + 1) * bucketSize);
    let sum = 0;
    let count = 0;
    for (let j = start; j < end && j < points.length; j++) {
      sum += points[j];
      count++;
    }
    result.push(count > 0 ? sum / count : points[start]);
  }
  return result;
}

export interface SeriesStats {
  min: number;
  max: number;
  latest: number;
  range: number;
}

export function seriesStats(points: number[]): SeriesStats {
  const min = Math.min(...points);
  const max = Math.max(...points);
  return { min, max, latest: points[points.length - 1], range: max - min || 1 };
}

// SVG polyline "x,y x,y ..." coordinates for a sparkline of the given size.
export function sparklineCoords(points: number[], w: number, h: number): string {
  const { min, range } = seriesStats(points);
  const step = w / (points.length - 1);
  return points
    .map((p, i) => {
      const x = (i * step).toFixed(1);
      const y = (h - ((p - min) / range) * (h - 8) - 4).toFixed(1);
      return x + ',' + y;
    })
    .join(' ');
}
