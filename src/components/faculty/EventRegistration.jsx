/**
 * Registration for ONE event.
 *  - shows the seats (filled / reserved in your list / total) and who is already registered
 *  - students can be added one at a time (saved right away) or collected in a list (kept in localStorage
 *    so it survives a page refresh) and submitted together
 *  - you do NOT have to fill every seat at once; come back later and add more
 */
import { useEffect, useState } from 'react';
import { api } from '../../services/api.js';
import { toast, fail } from '../../utils/toast.js';
import Alert from '../ui/Alert.jsx';
import StudentForm from './StudentForm.jsx';
import TeamPicker from './TeamPicker.jsx';

const read = (key) => { try { return JSON.parse(localStorage.getItem(key) || '[]'); } catch { return []; } };
const write = (key, list) => { try { localStorage.setItem(key, JSON.stringify(list)); } catch { /* storage not available */ } };

export default function EventRegistration({ event, faculty, onChanged }) {
  const storageKey = `panache:staged:${faculty.department}:${faculty.name}:${event._id}`;

  const [staged, setStaged] = useState(() => read(storageKey));   // students waiting in the list
  const [players, setPlayers] = useState(null);                    // students already saved for this event
  const [problems, setProblems] = useState({});                    // erp -> reason it was not saved
  const [showForm, setShowForm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [team, setTeam] = useState({ teamName: '' });

  const saveStaged = (list) => { setStaged(list); write(storageKey, list); };
  const loadPlayers = () => api(`/faculty/events/${event._id}/players`).then(setPlayers).catch(fail);

  // a different event was selected
  useEffect(() => {
    setStaged(read(storageKey));
    setProblems({});
    setTeam({ teamName: '' });
    setShowForm(false);
    setPlayers(null);
    loadPlayers();
  }, [event._id]);

  const taken = event.seats - event.free;          // already saved
  const remaining = event.free - staged.length;    // seats not yet used by saved students or your list
  const open = faculty.registrationOpen || faculty.editableOpen;   // editable window: removed students may move
  const noSeats = event.seats === 0;

  /** Puts a student in the browser list. */
  const stage = (student) => {
    if (staged.some((s) => s.erp === student.erp)) { toast('This ERP number is already in your list.', 'error'); return false; }
    if (remaining <= 0 && !event.isTeamEvent) { toast('All remaining seats are already in your list. Submit them first.', 'error'); return false; }
    saveStaged([...staged, student]);
    toast('Added to your list');
    return true;
  };

  /** Sends students to the server (a single student or the whole list). */
  const send = async (rows) => {
    if (event.isTeamEvent && !team.teamId && !team.teamName?.trim()) { toast('Enter a team name or pick a team first.', 'error'); return false; }
    setBusy(true);
    let outcome;
    try {
      outcome = await api(`/faculty/events/${event._id}/students`, { method: 'POST', body: { students: rows, ...(event.isTeamEvent && { team }) } });
    } catch (e) {
      if (!e.results) { fail(e); setBusy(false); return false; }
      outcome = e;                                  // "nothing saved" answers still carry a reason for every student
    }

    const saved = new Set();
    const failed = {};
    outcome.results.forEach((r) => (r.ok ? saved.add(r.erp) : (failed[r.erp] = r.reason)));

    saveStaged(staged.filter((s) => !saved.has(s.erp)));   // saved ones leave the list, the others stay so they can be fixed
    setProblems(failed);

    if (saved.size) {
      toast(`${saved.size} student${saved.size > 1 ? 's' : ''} saved`);
      if (outcome.team) setTeam({ teamId: outcome.team.teamId, label: `${outcome.team.teamId} · ${outcome.team.teamName}` });
      loadPlayers();
      onChanged();                                  // refresh the seat numbers
    } else {
      toast(outcome.message || 'No students were saved.', 'error');
    }
    setBusy(false);
    return saved.size > 0 && !Object.keys(failed).length;
  };

  // team events: a student who already holds a seat may still join a team
  const canAdd = open && !noSeats && (remaining > 0 || event.isTeamEvent);

  return (
    <section className="card register">
      <h3>{event.name} <span className="tag">{event.category}</span> {event.isSpecial && <span className="tag">Special</span>}</h3>
      <p className="muted small">{[event.date, event.time, event.venue].filter(Boolean).join(' · ')}</p>

      {event.isSpecial && <p className="muted small">Special event: it is an extra and does not use up a student's category limit.</p>}

      {event.isTeamEvent && <TeamPicker key={event._id} event={event} team={team} onChange={setTeam} />}

      {/* seat meter */}
      <p className="small">
        <b>{taken}</b> of <b>{event.seats}</b> seats filled
        {staged.length > 0 && <> · <b>{staged.length}</b> in your list</>}
      </p>
      <div className="meter" aria-hidden="true">
        <div className="meter__filled" style={{ width: `${event.seats ? (taken / event.seats) * 100 : 0}%` }} />
        <div className="meter__staged" style={{ width: `${event.seats ? (staged.length / event.seats) * 100 : 0}%` }} />
      </div>

      {!open && <Alert type="warn" title="Registration is currently closed.">Students cannot be added until the admin opens registration again.</Alert>}
      {noSeats && <Alert type="warn" title="No seats are allotted to your department for this event.">Please contact the admin.</Alert>}

      <div className="register__split">
        <div>
          <h4>Registered ({players ? players.length : '…'})</h4>
          {players && !players.length && <p className="muted small">Nobody yet.</p>}
          <div className="chip-list">
            {(players || []).map((p) => <span className="chip" key={p._id}>{p.name} · {p.erp}</span>)}
          </div>
        </div>

        <div>
          <h4>Your list ({staged.length})</h4>
          {!staged.length && <p className="muted small">Students you add with "Add to list" wait here until you submit.</p>}
          {staged.map((s) => (
            <p key={s.erp} className="small">
              {s.name} · {s.erp}{' '}
              <button className="btn-mini btn-mini--danger" onClick={() => saveStaged(staged.filter((x) => x.erp !== s.erp))}>Remove</button>
              {problems[s.erp] && <span className="tag tag--bad"> {problems[s.erp]}</span>}
            </p>
          ))}
          {!!staged.length && (
            <button className="btn" disabled={busy || !open} onClick={() => send(staged)}>
              {busy ? 'Saving…' : `Submit all (${staged.length})`}
            </button>
          )}
        </div>
      </div>

      {canAdd && !showForm && <button className="btn btn--alt" onClick={() => setShowForm(true)}>Add student</button>}
      {canAdd && showForm && <StudentForm remaining={remaining} busy={busy} problems={problems} onStage={stage} onSubmitNow={(s) => send([s])} />}
      {open && !noSeats && remaining <= 0 && (
        <Alert type="ok" title={staged.length ? 'All remaining seats are in your list.' : 'All seats for this event are filled.'}>
          {staged.length ? 'Press "Submit all" to save them.' : 'You can free a seat from the Students tab.'}
        </Alert>
      )}
    </section>
  );
}
