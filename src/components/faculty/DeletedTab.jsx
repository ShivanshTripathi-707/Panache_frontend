/** Students that were removed from an event (kept as a record, shown in their own tab). */
import { useEffect, useState } from 'react';
import { api } from '../../services/api.js';
import { fail } from '../../utils/toast.js';

export default function DeletedTab() {
  const [rows, setRows] = useState(null);
  useEffect(() => { api('/faculty/deleted').then(setRows).catch(fail); }, []);

  if (!rows) return <p className="muted">Loading…</p>;
  if (!rows.length) return <p className="muted">Nothing has been deleted.</p>;

  return (
    <div className="grid">
      {rows.map((r) => (
        <article className="card card--removed" key={r._id}>
          <h3>{r.name}</h3>
          <p>ERP {r.erp} · {r.enrollment}</p>
          <p>{r.phone}</p>
          <p>{r.eventName ? `${r.category}: ${r.eventName}` : (r.registrations || []).map((x) => x.eventName).join(', ')}</p>
          <p className="small">{new Date(r.createdAt).toLocaleString()}</p>
        </article>
      ))}
    </div>
  );
}
