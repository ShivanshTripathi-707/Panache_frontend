/**
 * Seats: pick an event, then type how many seats EACH department gets (e.g. Computer Science -> Kabaddi -> 7).
 * The whole table is saved with one button (one request, one bulk write).
 */
import { useState } from 'react';
import { api } from '../../services/api.js';
import { toast, fail } from '../../utils/toast.js';
import { onlyDigits } from '../../utils/inputs.js';
import Select from '../ui/Select.jsx';
import Alert from '../ui/Alert.jsx';

export default function SeatsTab({ data }) {
  const [eventId, setEventId] = useState('');
  const [rows, setRows] = useState(null);
  const [values, setValues] = useState({});
  const [all, setAll] = useState('');
  const [error, setError] = useState();
  const [busy, setBusy] = useState(false);

  const load = (id) =>
    api(`/admin/seats/${id}`)
      .then((d) => { setRows(d.rows); setValues(Object.fromEntries(d.rows.map((r) => [r.departmentId, String(r.seats)]))); })
      .catch(fail);

  const choose = (id) => { setEventId(id); setRows(null); setError(); if (id) load(id); };

  const save = async () => {
    setBusy(true);
    setError();
    try {
      const seats = rows.map((r) => ({ departmentId: r.departmentId, seats: Number(values[r.departmentId] || 0) }));
      await api(`/admin/seats/${eventId}`, { method: 'PUT', body: { seats } });
      toast('Seats saved');
      load(eventId);
    } catch (e) {
      setError(e);
      fail(e);
    }
    setBusy(false);
  };

  const options = data.events.map((e) => ({ value: e._id, label: `${e.category} · ${e.name}` }));

  return (
    <>
      <p className="muted small">Seats are given per event, per department. A department can register at most that many students for the event.</p>
      <Select label="Event" placeholder="Select an event" value={eventId} onChange={choose} options={options} />

      {rows && (
        <div className="card card--wide">
          <div className="row">
            <label className="field">
              <span>Give every department the same number</span>
              <input className="input" inputMode="numeric" maxLength={3} value={all} onChange={(e) => setAll(onlyDigits(e.target.value, 3))} placeholder="e.g. 7" />
            </label>
            <button className="btn-mini" disabled={all === ''} onClick={() => setValues(Object.fromEntries(rows.map((r) => [r.departmentId, all])))}>Apply to all</button>
          </div>

          {rows.map((r) => (
            <div className="seat-row" key={r.departmentId}>
              <div>
                <b>{r.name}</b>
                <div className="small muted">{r.filled} already registered</div>
              </div>
              <input
                className="input" inputMode="numeric" maxLength={3} aria-label={`Seats for ${r.name}`}
                value={values[r.departmentId] ?? ''} onChange={(e) => setValues((v) => ({ ...v, [r.departmentId]: onlyDigits(e.target.value, 3) }))}
              />
            </div>
          ))}

          {error && <Alert title={error.message} />}
          <button className="btn" disabled={busy} onClick={save}>{busy ? 'Saving…' : 'Save seats'}</button>
        </div>
      )}
    </>
  );
}
