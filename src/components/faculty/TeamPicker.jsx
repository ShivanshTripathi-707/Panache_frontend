/** For team events: start a new team, or search every department's teams by Team ID / name and pick one. */
import { useState } from 'react';
import { api } from '../../services/api.js';
import { fail } from '../../utils/toast.js';
import { TextField } from '../ui/Fields.jsx';

export default function TeamPicker({ event, team, onChange }) {
  const [query, setQuery] = useState('');
  const [teams, setTeams] = useState(null);

  const search = (e) => {
    e.preventDefault();
    api(`/faculty/events/${event._id}/teams?q=${encodeURIComponent(query)}`).then(setTeams).catch(fail);
  };

  return (
    <div className="shift-box">
      <b>Team of {event.teamSize}</b>
      {team.teamId
        ? <p className="small">Adding to <b>{team.label}</b> <button className="btn-mini" onClick={() => onChange({ teamName: '' })}>Change</button></p>
        : <TextField label="New team name" required={false} maxLength={60} value={team.teamName || ''} onChange={(teamName) => onChange({ teamName })} />}

      <form className="row" onSubmit={search}>
        <TextField label="Find a team (Team ID or name)" required={false} value={query} onChange={(v) => setQuery(v.toUpperCase())} type="search" />
        <button className="btn btn--sm btn--ghost">Search</button>
      </form>
      {teams && !teams.length && <p className="muted small">No team found.</p>}
      {teams?.map((t) => (
        <div key={t.teamId}>
          <p className="small">
            <b>{t.teamId}</b> · {t.teamName} · {t.memberCount}/{t.maxSize} · by {t.createdBy}{' '}
            {t.memberCount < t.maxSize && <button className="btn-mini" onClick={() => onChange({ teamId: t.teamId, label: `${t.teamId} · ${t.teamName}` })}>Use</button>}
          </p>
          <div className="chip-list">{t.members.map((m) => <span className="chip" key={m._id}>{m.name} · {m.department}</span>)}</div>
        </div>
      ))}
    </div>
  );
}
