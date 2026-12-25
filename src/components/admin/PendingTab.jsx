/** Google Form faculty whose department did not match: choose the right department and approve. */
import { useState } from 'react';
import { toast } from '../../utils/toast.js';
import Select from '../ui/Select.jsx';

export default function PendingTab({ data, act }) {
  const [choice, setChoice] = useState({});

  if (!data.pending.length) return <p className="muted">Nothing is waiting for approval.</p>;

  return (
    <>
      <p className="muted">These people filled the Google Form but typed a department that does not match yours. Choose the right department and approve.</p>
      <div className="grid">
        {data.pending.map((p) => (
          <article className="card" key={p._id}>
            <h3>{p.name}</h3>
            <p>{p.email} · {p.phone}</p>
            <p>Typed department: <b>{p.departmentName}</b></p>
            <Select label="Assign department" required={false} value={choice[p._id] || ''} onChange={(v) => setChoice({ ...choice, [p._id]: v })} options={data.departments.map((d) => ({ value: d._id, label: d.name }))} />
            <button className="btn-mini" onClick={() => (choice[p._id] ? act(`/admin/pending/${p._id}/approve`, 'POST', { departmentId: choice[p._id] }, 'Faculty approved') : toast('Select a department first.', 'error'))}>Approve</button>
            <button className="btn-mini btn-mini--danger" onClick={() => confirm('Reject this entry?') && act(`/admin/pending/${p._id}`, 'DELETE', undefined, 'Entry rejected')}>Reject</button>
          </article>
        ))}
      </div>
    </>
  );
}
