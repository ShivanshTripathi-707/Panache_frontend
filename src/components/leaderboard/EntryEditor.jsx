/**
 * Score one department for ONE day. Pick an event (or a custom entry), type the points, Add / Update.
 * The day's total is the sum of the entries, calculated by the server; it cannot be typed.
 */
import { useState } from 'react';
import { api } from '../../services/api.js';
import { toast } from '../../utils/toast.js';
import Alert from '../ui/Alert.jsx';

const USUAL = ['GAME', 'SPONSORSHIP', 'DISCIPLINE', 'MAX PARTICIPATION'];

/** Digits with at most one dot; a leading minus is a penalty. */
const cleanPoints = (value) => value.replace(/[^0-9.-]/g, '').replace(/(?!^)-/g, '').replace(/(\..*)\./g, '$1');

export default function EntryEditor({ entry, day, events, onData }) {
  const [custom, setCustom] = useState(false);
  const [eventId, setEventId] = useState('');
  const [label, setLabel] = useState('');
  const [points, setPoints] = useState('');
  const [error, setError] = useState();
  const [busy, setBusy] = useState(false);

  const rows = entry.breakdown?.[`d${day}`] || [];
  const total = entry.days[day - 1];
  const existing = custom
    ? rows.find((r) => r.sourceType === 'MANUAL' && r.label === label.trim())
    : rows.find((r) => r.sourceType === 'EVENT' && r.eventId === eventId);
  const nameOf = (r) => (r.sourceType === 'EVENT' && events.find((e) => e._id === r.eventId)?.name) || r.label;

  const call = async (path, method, body, okMessage) => {
    setBusy(true);
    setError();
    let ok = false;
    try {
      onData(await api(`/leaderboard/departments/${entry.id}${path}`, { method, body }));
      toast(okMessage);
      ok = true;
    } catch (e) {
      setError(e);
    }
    setBusy(false);
    return ok;
  };

  const reset = () => { setEventId(''); setLabel(''); setPoints(''); };

  const save = async (event) => {
    event.preventDefault();
    const row = custom ? { sourceType: 'MANUAL', label: label.trim(), points } : { sourceType: 'EVENT', eventId, points };
    if (await call('/breakdown', 'PATCH', { day, row }, `Day ${day}: ${existing ? 'updated' : 'added'}`)) reset();
  };

  const edit = (r) => {
    setError();
    setCustom(r.sourceType === 'MANUAL');
    setEventId(r.eventId || '');
    setLabel(r.sourceType === 'MANUAL' ? r.label : '');
    setPoints(String(r.points));
  };

  const toggleElimination = () => {
    const next = !entry.eliminated;
    if (next && !confirm(`Eliminate ${entry.name}? It will be removed from the rankings.`)) return;
    call('/eliminate', 'PATCH', { eliminated: next }, next ? 'Eliminated' : 'Back in the competition');
  };

  return (
    <div className="card editor">
      <div className="score-head">
        <div>
          <h3>{entry.name} {entry.eliminated && <span className="tag tag--bad">Eliminated</span>}</h3>
          <p>Day {day} rank: <b>{entry.ranks[`d${day}`] ?? '–'}</b></p>
        </div>
        <output className="score-total" aria-live="polite"><b>{total ?? '–'}</b><span>Day {day} total</span></output>
      </div>

      {!rows.length && <p className="muted small">No points entered for Day {day} yet.</p>}
      <ul className="score-rows">
        {rows.map((r) => (
          <li key={r.eventId || `m:${r.label}`}>
            <span>{nameOf(r)}{r.sourceType === 'MANUAL' && <span className="tag">Custom</span>}</span>
            <b>{r.points}</b>
            <button type="button" className="btn-mini" disabled={busy} onClick={() => edit(r)}>Edit</button>
            <button type="button" className="btn-mini btn-mini--danger" disabled={busy} aria-label={`Remove ${nameOf(r)}`}
              onClick={() => confirm(`Remove ${nameOf(r)} (${r.points}) from Day ${day}?`) && call('/breakdown', 'PATCH', { day, remove: r }, 'Removed')}>✕</button>
          </li>
        ))}
      </ul>

      <form className="score-form" onSubmit={save}>
        {custom ? (
          <>
            <input className="input" list="breakdown-names" required maxLength={40} placeholder="Name (e.g. Discipline)" aria-label="Custom entry name"
              value={label} onChange={(e) => setLabel(e.target.value.toUpperCase())} />
            <datalist id="breakdown-names">{USUAL.map((k) => <option key={k} value={k} />)}</datalist>
          </>
        ) : (
          <select className="select" required aria-label="Event" value={eventId}
            onChange={(e) => {
              const id = e.target.value;
              setEventId(id);
              const row = rows.find((r) => r.eventId === id);
              setPoints(row ? String(row.points) : '');
            }}>
            <option value="">Select an event</option>
            {events.map((e) => <option key={e._id} value={e._id}>{e.category}: {e.name}</option>)}
          </select>
        )}
        <input className="input" required inputMode="text" placeholder="Points" aria-label="Points" value={points} onChange={(e) => setPoints(cleanPoints(e.target.value))} />
        <button className="btn" disabled={busy}>{existing ? 'Update' : 'Add'}</button>
      </form>
      <button type="button" className="btn-mini" onClick={() => { setCustom(!custom); reset(); setError(); }}>
        {custom ? 'Pick from events' : 'Custom / manual entry'}
      </button>

      {error && <Alert title={error.message} />}
      <div className="row">
        <button type="button" className="btn-mini" disabled={busy || !rows.length}
          onClick={() => confirm(`Clear all Day ${day} points of ${entry.name}?`) && call('/marks', 'PUT', { day, score: '' }, `Day ${day} cleared`)}>Clear Day {day}</button>
        <button type="button" className={`btn btn--sm ${entry.eliminated ? 'btn--alt' : 'btn--ghost'}`} disabled={busy} onClick={toggleElimination}>
          {entry.eliminated ? 'Bring back (undo elimination)' : 'Eliminate'}
        </button>
      </div>
    </div>
  );
}
