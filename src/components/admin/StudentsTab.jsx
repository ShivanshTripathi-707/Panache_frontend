/**
 * Students: search, shift a registration to another event, delete.
 * A shift REPLACES the registration (never duplicates) and needs a written reason, which is saved in the shift history.
 */
import { useState } from 'react';
import { api } from '../../services/api.js';
import { fail } from '../../utils/toast.js';
import { TextField, TextArea } from '../ui/Fields.jsx';
import WelcomeEmails from './WelcomeEmails.jsx';

const MAX_SHOWN = 100;

/** The last shifts with their reasons. */
function ShiftHistory() {
  const [rows, setRows] = useState(null);
  const [open, setOpen] = useState(false);

  const toggle = () => {
    setOpen(!open);
    if (!open) api('/admin/shifts').then(setRows).catch(fail);
  };

  return (
    <>
      <button className="btn btn--ghost btn--sm" onClick={toggle}>{open ? 'Hide' : 'Show'} shift history</button>
      {open && (!rows ? <p className="muted">Loading…</p> : !rows.length ? <p className="muted">No shifts yet.</p> : (
        <div className="grid">
          {rows.map((r) => (
            <article className="card" key={r._id}>
              <h3>{r.studentName} <span className="muted small">ERP {r.erp}</span></h3>
              <p>{r.fromEventName} → {r.toEventName}</p>
              <p className="qtext">Reason: {r.reason}</p>
              <p className="small">{new Date(r.createdAt).toLocaleString()}</p>
            </article>
          ))}
        </div>
      ))}
    </>
  );
}

export default function StudentsTab({ data, act }) {
  const [search, setSearch] = useState('');
  const [shift, setShift] = useState(null);       // { studentId, fromEventId, toEventId } while a shift waits for its reason
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);

  const needle = search.trim().toLowerCase();
  const matches = data.students.filter((s) => !needle || `${s.name} ${s.erp} ${s.enrollment} ${s.department}`.toLowerCase().includes(needle));
  const eventName = (id) => data.events.find((e) => e._id === id)?.name;

  const confirmShift = async (event) => {
    event.preventDefault();
    setBusy(true);
    const ok = await act(`/admin/students/${shift.studentId}/shift`, 'PATCH', { fromEventId: shift.fromEventId, toEventId: shift.toEventId, reason }, 'Student shifted');
    setBusy(false);
    if (ok) { setShift(null); setReason(''); }
  };

  return (
    <>
      <WelcomeEmails />
      <TextField label="Search" type="search" required={false} placeholder="Name, ERP, enrollment or department…" value={search} onChange={setSearch} />
      <p className="muted small">Showing {Math.min(matches.length, MAX_SHOWN)} of {matches.length}</p>

      <div className="grid">
        {matches.slice(0, MAX_SHOWN).map((s) => (
          <article className="card" key={s._id}>
            <h3>{s.name}</h3>
            <p>ERP {s.erp} · {s.enrollment} · {s.department}</p>
            <p>{s.phone} · {s.email}</p>

            {s.registrations.map((r, i) => {
              const pending = shift && shift.studentId === s._id && shift.fromEventId === r.eventId;
              return (
                <div key={i}>
                  <label className="field">
                    <span>{r.category}</span>
                    <select className="select" value={pending ? shift.toEventId : r.eventId}
                      onChange={(e) => {
                        setReason('');
                        setShift(e.target.value === r.eventId ? null : { studentId: s._id, fromEventId: r.eventId, toEventId: e.target.value });
                      }}>
                      {data.events.map((ev) => <option key={ev._id} value={ev._id}>{ev.category}: {ev.name}{ev.isSpecial ? ' (special)' : ''}</option>)}
                    </select>
                  </label>

                  {pending && (
                    <form className="shift-box" onSubmit={confirmShift}>
                      <b>Shift {s.name} from {eventName(r.eventId)} to {eventName(shift.toEventId)}?</b>
                      <TextArea label="Reason for the shift (required)" required minLength={3} maxLength={300} rows={3} placeholder="Why is this student being moved?" value={reason} onChange={setReason} hint={`${reason.length} / 300`} />
                      <div className="row">
                        <button className="btn btn--sm" disabled={busy}>{busy ? 'Shifting…' : 'Confirm shift'}</button>
                        <button type="button" className="btn btn--sm btn--ghost" onClick={() => { setShift(null); setReason(''); }}>Cancel</button>
                      </div>
                    </form>
                  )}
                </div>
              );
            })}

            <button className="btn-mini btn-mini--danger" onClick={() => confirm(`Delete ${s.name}? All their seats become free.`) && act(`/admin/students/${s._id}`, 'DELETE')}>Delete</button>
          </article>
        ))}
      </div>

      <h2>Shift history</h2>
      <ShiftHistory />
    </>
  );
}
