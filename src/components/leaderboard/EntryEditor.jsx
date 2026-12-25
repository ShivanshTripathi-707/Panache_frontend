/**
 * Edit one department / combined group, day by day:
 *   Point            : the marks of the day (this is what the ranking uses)
 *   Breakdown (OPTIONAL): key / value rows such as Game 14, Sponsorship 10, Discipline 25, Max Participation 9.
 *                         Saved for the leaderboard panel only; nobody else ever sees it.
 * Plus: eliminate (or bring back) the team.
 */
import { useEffect, useState } from 'react';
import { api } from '../../services/api.js';
import { toast } from '../../utils/toast.js';
import { TextField } from '../ui/Fields.jsx';
import Alert from '../ui/Alert.jsx';

const USUAL = ['Game', 'Sponsorship', 'Discipline', 'Max Participation'];

/** Digits with at most one dot (marks may have decimals). */
const cleanMarks = (value) => value.replace(/[^0-9.]/g, '').replace(/(\..*)\./g, '$1');
/** Same, but a leading minus is allowed (a penalty). */
const cleanValue = (value) => value.replace(/[^0-9.-]/g, '').replace(/(?!^)-/g, '').replace(/(\..*)\./g, '$1');

const rowsOf = (entry, i) => (entry.breakdown?.[`d${i + 1}`] || []).map((r) => ({ key: r.key, value: String(r.value) }));
const sumOf = (rows) => Math.round(rows.reduce((a, r) => a + (Number(r.value) || 0), 0) * 100) / 100;

export default function EntryEditor({ entry, onData }) {
  // start from what is saved (so nothing flashes empty); the effect below keeps it in step afterwards
  const [points, setPoints] = useState(() => entry.days.map((d) => (d === null ? '' : String(d))));
  const [rows, setRows] = useState(() => [0, 1, 2].map((i) => rowsOf(entry, i)));        // breakdown rows of day 1, 2, 3
  const [opened, setOpened] = useState([false, false, false]);
  const [error, setError] = useState();
  const [busy, setBusy] = useState(false);

  // show what is saved whenever another entry is picked or the data changes
  useEffect(() => {
    setPoints(entry.days.map((d) => (d === null ? '' : String(d))));
    setRows([0, 1, 2].map((i) => rowsOf(entry, i)));
    setOpened([false, false, false]);
    setError();
  }, [entry.key, JSON.stringify([entry.days, entry.breakdown])]);

  const base = `/leaderboard/${entry.kind === 'group' ? 'groups' : 'departments'}/${entry.id}`;

  const call = async (path, method, body, okMessage) => {
    setBusy(true);
    setError();
    try {
      onData(await api(base + path, { method, body }));
      toast(okMessage);
    } catch (e) {
      setError(e);
    }
    setBusy(false);
  };

  const changeRows = (day, change) => setRows((all) => all.map((list, i) => (i === day ? change(list) : list)));
  const addUsual = (day) => changeRows(day, (list) => [...list, ...USUAL.filter((k) => !list.some((r) => r.key.toLowerCase() === k.toLowerCase())).map((key) => ({ key, value: '' }))]);

  const saveDay = (day) => {
    if (points[day] === '') return setError({ message: `Enter the Day ${day + 1} Point first (or use "Use total as Point").` });
    // empty rows are skipped by the server, so an untouched breakdown never blocks saving
    call('/marks', 'PUT', { day: day + 1, score: points[day], breakdown: rows[day] }, `Day ${day + 1} saved`);
  };

  const toggleElimination = () => {
    const next = !entry.eliminated;
    if (next && !confirm(`Eliminate ${entry.name}? It will be removed from the rankings.`)) return;
    call('/eliminate', 'PATCH', { eliminated: next }, next ? 'Eliminated' : 'Back in the competition');
  };

  return (
    <div className="card editor">
      <h3>{entry.name} {entry.eliminated && <span className="tag tag--bad">Eliminated</span>}</h3>
      {entry.kind === 'group' && <p className="muted small">Combined: {entry.members.map((m) => m.name).join(', ')}</p>}
      <p className="muted">
        Total <b>{entry.total ?? 'not entered'}</b> · Overall rank <b>{entry.ranks.overall ?? '–'}</b>
        {' '}· Day ranks <b>{[entry.ranks.d1, entry.ranks.d2, entry.ranks.d3].map((r) => r ?? '–').join(' / ')}</b>
      </p>

      <datalist id="breakdown-names">{USUAL.map((k) => <option key={k} value={k} />)}</datalist>

      {points.map((point, day) => {
        const shown = opened[day] || rows[day].length > 0;
        return (
          <div className="day-block" key={day}>
            <h4>Day {day + 1}</h4>
            <TextField label="Point" required={false} inputMode="decimal" placeholder="Enter the day's Point" value={point}
              onChange={(v) => setPoints((p) => p.map((x, j) => (j === day ? cleanMarks(v) : x)))} />

            {!shown && <button type="button" className="btn-mini" onClick={() => setOpened((o) => o.map((x, j) => (j === day ? true : x)))}>+ Add breakdown (optional)</button>}

            {shown && (
              <div className="breakdown">
                <span className="muted small">Breakdown (optional): only the leaderboard panel can see this.</span>
                {rows[day].map((row, j) => (
                  <div className="breakdown__row" key={j}>
                    <input className="input" list="breakdown-names" placeholder="Name (e.g. Game)" aria-label="Breakdown name" maxLength={40} value={row.key}
                      onChange={(e) => changeRows(day, (list) => list.map((r, k) => (k === j ? { ...r, key: e.target.value } : r)))} />
                    <input className="input" inputMode="decimal" placeholder="Value" aria-label="Breakdown value" value={row.value}
                      onChange={(e) => changeRows(day, (list) => list.map((r, k) => (k === j ? { ...r, value: cleanValue(e.target.value) } : r)))} />
                    <button type="button" className="btn-mini btn-mini--danger" aria-label="Remove row" onClick={() => changeRows(day, (list) => list.filter((_, k) => k !== j))}>✕</button>
                  </div>
                ))}
                <div className="row">
                  <button type="button" className="btn-mini" onClick={() => changeRows(day, (list) => [...list, { key: '', value: '' }])}>+ Add row</button>
                  <button type="button" className="btn-mini" onClick={() => addUsual(day)}>+ Add usual rows</button>
                  {rows[day].length > 0 && (
                    <button type="button" className="btn-mini" onClick={() => setPoints((p) => p.map((x, j) => (j === day ? String(sumOf(rows[day])) : x)))}>
                      Use total ({sumOf(rows[day])}) as Point
                    </button>
                  )}
                </div>
              </div>
            )}

            <button className="btn btn--sm" disabled={busy} onClick={() => saveDay(day)}>Save Day {day + 1}</button>
            <button className="btn-mini" disabled={busy} onClick={() => call('/marks', 'PUT', { day: day + 1, score: '' }, `Day ${day + 1} cleared`)}>Clear day</button>
          </div>
        );
      })}

      {error && <Alert title={error.message} />}
      <button className={`btn btn--sm ${entry.eliminated ? 'btn--alt' : ''}`} disabled={busy} onClick={toggleElimination}>
        {entry.eliminated ? 'Bring back (undo elimination)' : 'Eliminate'}
      </button>
    </div>
  );
}
