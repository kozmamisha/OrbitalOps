import { useEffect, useState } from 'react';
import type { Incident } from '../api/types';
import type { StationStatus } from '../domain/station';
import { formatShortDate } from '../domain/format';

interface Props {
  status: StationStatus;
  statusColor: string;
  topIncident: Incident | null;
  o2Breach: boolean;
}

// Replaces the old utils.flashAlert() DOM hack: the flash is now React state,
// triggered when the O2 reading breaches the critical floor.
export default function AlertBanner({ status, statusColor, topIncident, o2Breach }: Props) {
  const [flashing, setFlashing] = useState(false);
  useEffect(() => {
    if (!o2Breach) return;
    setFlashing(true);
    const id = setTimeout(() => setFlashing(false), 600);
    return () => clearTimeout(id);
  }, [o2Breach]);

  if (status === 'NOMINAL' || !topIncident) {
    return null;
  }

  return (
    <div className={flashing ? 'alert-banner alert-flash' : 'alert-banner'} style={{ borderColor: statusColor }}>
      <strong style={{ color: statusColor }}>{status === 'CRITICAL' ? 'CRITICAL ALERT' : 'ATTENTION'}</strong>
      <span style={{ marginLeft: 10 }}>
        {topIncident.id}: {topIncident.title}
      </span>
      <span style={{ marginLeft: 'auto', color: '#8892a6', fontSize: 12 }}>{formatShortDate(topIncident.timestamp)}</span>
    </div>
  );
}
