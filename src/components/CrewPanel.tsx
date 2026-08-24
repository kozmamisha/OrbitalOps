import { useApiResource } from '../hooks/useApiResource';
import Panel from './Panel';
import { sortCrew } from '../domain/crew';
import { CREW_DOT } from '../config';
import type { CrewMember, CrewResponse } from '../api/types';

export default function CrewPanel() {
  const { data, loading, error, reload } = useApiResource<CrewResponse>('crew');
  return (
    <Panel title="Crew" loading={loading} error={error} loadingText="Loading crew roster…" onRetry={reload}>
      {data && (
        <>
          <h2>Crew</h2>
          <ul className="crew-list">
            {sortCrew(data.members).map((m) => (
              <CrewRow key={m.id} member={m} />
            ))}
          </ul>
        </>
      )}
    </Panel>
  );
}

function CrewRow({ member }: { member: CrewMember }) {
  return (
    <li className={member.onDuty ? 'crew-row crew-on' : 'crew-row'}>
      <span className="crew-dot" style={{ background: member.onDuty ? CREW_DOT.onDuty : CREW_DOT.offDuty }} />
      <div className="crew-main">
        <span className="crew-name">{member.name}</span>
        <span className="crew-role">
          {member.role} · shift {member.shift}
        </span>
      </div>
      <div className="crew-vitals">
        <span title="heart rate">♥ {member.heartRate}</span>
        <span title="sleep last night">☾ {member.sleepHours}h</span>
        <span title="mission day">d{member.missionDay}</span>
      </div>
    </li>
  );
}
