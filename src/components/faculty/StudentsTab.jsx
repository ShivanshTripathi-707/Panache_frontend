/** The department's students. Edit / remove appear only while the editable window is open. */
import { useEffect, useState } from 'react';
import { api } from '../../services/api.js';
import { toast, fail } from '../../utils/toast.js';
import { TextField, PhoneField, DigitsField } from '../ui/Fields.jsx';

export default function StudentsTab({ editable, onChanged }) {
  const [students, setStudents] = useState(null);
  const [search, setSearch] = useState('');
  const [draft, setDraft] = useState(null);   // the student being edited

  const load = () => api('/faculty/students').then(setStudents).catch(fail);
  useEffect(() => { load(); }, []);

  if (!students) return <p className="muted">Loading…</p>;

  const needle = search.trim().toLowerCase();
  const shown = students.filter((s) => !needle || `${s.name} ${s.erp} ${s.enrollment}`.toLowerCase().includes(needle));
  const set = (key) => (value) => setDraft((d) => ({ ...d, [key]: value }));

  const save = (event) => {
    event.preventDefault();
    const { _id, name, erp, enrollment, phone } = draft;
    api(`/faculty/students/${_id}`, { method: 'PUT', body: { name, erp, enrollment, phoneNumber: phone } })
      .then(() => { toast('Saved'); setDraft(null); load(); }).catch(fail);
  };

  const remove = (student, registration) => {
    if (!confirm(`Remove ${student.name} from ${registration.eventName}? They can never be added back to this event.`)) return;
    api(`/faculty/students/${student._id}/events/${registration.eventId}`, { method: 'DELETE' })
      .then(() => { toast('Student removed from the event'); load(); onChanged(); })
      .catch(fail);
  };

  return (
    <>
      <TextField label="Search" type="search" placeholder="Name, ERP or enrollment…" value={search} onChange={setSearch} required={false} />
      {!shown.length && <p className="muted">No students found.</p>}
      <div className="grid">
        {shown.map((s) => (
          <article className="card" key={s._id}>
            {editable && draft?._id === s._id ? (
              <form className="form" onSubmit={save}>
                <TextField label="Name" required value={draft.name} onChange={set('name')} />
                <DigitsField label="ERP" value={draft.erp} onChange={set('erp')} />
                <TextField label="Enrollment number" required value={draft.enrollment} onChange={set('enrollment')} />
                <PhoneField value={draft.phone} onChange={set('phone')} />
                <div className="row">
                  <button className="btn btn--sm">Save</button>
                  <button type="button" className="btn btn--sm btn--ghost" onClick={() => setDraft(null)}>Cancel</button>
                </div>
              </form>
            ) : (
              <>
                <h3>{s.name}</h3>
                <p>ERP {s.erp} · {s.enrollment}</p>
                <p>{s.phone} · {s.email}</p>
                <div className="chip-list">
                  {s.registrations.map((r) => (
                    <span className="chip" key={r.eventId}>
                      {r.category}: {r.eventName}
                      {editable && <button aria-label={`Remove from ${r.eventName}`} onClick={() => remove(s, r)}>✕</button>}
                    </span>
                  ))}
                </div>
                {editable && <button className="btn-mini" onClick={() => setDraft(s)}>Edit</button>}
              </>
            )}
          </article>
        ))}
      </div>
    </>
  );
}
