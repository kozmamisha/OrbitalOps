import { useState } from 'react';
import { useApiResource } from '../hooks/useApiResource';
import Panel from './Panel';
import { severityColorFor, sortBySeverity, visibleIncidents } from '../domain/incidents';
import { formatTimestamp } from '../domain/format';
import type { Incident, IncidentsResponse } from '../api/types';

// Stable fallback: a terminal fetch failure resolves to an empty feed rather
// than surfacing an error (the historical "swallow" behavior ops relies on).
const EMPTY_INCIDENTS: IncidentsResponse = { updated: '', items: [] };

export default function IncidentFeed() {
  const { data, loading, error, reload } = useApiResource<IncidentsResponse>('incidents', { fallback: EMPTY_INCIDENTS });
  const [showResolved, setShowResolved] = useState(false);
  return (
    <Panel title="Incidents" loading={loading} error={error} loadingText="Loading incident feed…" onRetry={reload}>
      {data && (
        <>
          <h2>
            Incidents
            <label className="toggle">
              <input type="checkbox" checked={showResolved} onChange={(e) => setShowResolved(e.target.checked)} />
              show resolved
            </label>
          </h2>
          <IncidentList items={sortBySeverity(visibleIncidents(data.items, showResolved))} />
        </>
      )}
    </Panel>
  );
}

function IncidentList({ items }: { items: Incident[] }) {
  return (
    <ul className="incident-list">
      {items.map((inc) => (
        <IncidentRow key={inc.id} incident={inc} />
      ))}
      {items.length === 0 && <li className="incident-empty">No incidents to show.</li>}
    </ul>
  );
}

function IncidentRow({ incident }: { incident: Incident }) {
  return (
    <li className={incident.resolved ? 'incident-row incident-resolved' : 'incident-row'}>
      <span className="incident-sev" style={{ background: severityColorFor(incident.severity) }}>
        {incident.severity}
      </span>
      <div className="incident-main">
        <span className="incident-title">
          {incident.id} · {incident.title}
        </span>
        <span className="incident-meta">
          {incident.system} · {formatTimestamp(incident.timestamp)} · {incident.resolved ? 'resolved' : 'open'}
        </span>
      </div>
    </li>
  );
}
