/** All students of the faculty's department. Edit = name only. Delete = remove the student from one event. */
import { useEffect, useState } from 'react';
import { api } from '../../services/api.js';
import { toast, fail } from '../../utils/toast.js';
import { TextField } from '../ui/Fields.jsx';

export default function StudentsTab({ onChanged }) {
  const [students, setStudents] = useState(null);
  const [search, setSearch] = useState('');

  const load = () => api('/faculty/students').then(setStudents).catch(fail);
  useEffect(() => { load(); }, []);

  if (!students) return <p className="muted">Loading…</p>;

  const needle = search.trim().toLowerCase();
  const shown = students.filter((s) => !needle || `${s.name} ${s.erp} ${s.enrollment}`.toLowerCase().includes(needle));

  const rename = (student) => {
    const name = prompt('Student name', student.name);
    if (!name || name === student.name) return;
    api(`/faculty/students/${student._id}`, { method: 'PUT', body: { name } }).then(() => { toast('Name updated'); load(); }).catch(fail);
  };

  const remove = (student, registration) => {
    if (!confirm(`Remove ${student.name} from ${registration.eventName}? The seat becomes free again.`)) return;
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
            <h3>{s.name}</h3>
            <p>ERP {s.erp} · {s.enrollment}</p>
            <p>{s.phone} · {s.email}</p>
            <div className="chip-list">
              {s.registrations.map((r) => (
                <span className="chip" key={r.eventId}>
                  {r.category}: {r.eventName}
                  <button aria-label={`Remove from ${r.eventName}`} onClick={() => remove(s, r)}>✕</button>
                </span>
              ))}
            </div>
            <button className="btn-mini" onClick={() => rename(s)}>Edit name</button>
          </article>
        ))}
      </div>
    </>
  );
}
