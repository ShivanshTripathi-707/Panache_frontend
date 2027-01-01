/** Replacement approval queue (only for faculty with the replacement permission). */
import { useEffect, useRef, useState } from 'react';
import { api } from '../../services/api.js';
import { toast, fail } from '../../utils/toast.js';
import Tabs from '../ui/Tabs.jsx';

const STATES = ['PENDING', 'APPROVED', 'REJECTED'].map((key) => ({ key, label: key }));
const PAGE = 50;

export default function Replacements({ onError }) {
  const [status, setStatus] = useState('PENDING');
  const [rows, setRows] = useState(null);
  const [page, setPage] = useState(1);
  const [more, setMore] = useState(false);
  const [busy, setBusy] = useState(null);
  const latest = useRef(0);   // a slow answer for an old tab is ignored

  const load = async (next = 1) => {
    const ticket = ++latest.current;
    try {
      const found = await api(`/attendance/replacements?status=${status}&page=${next}`);
      if (ticket !== latest.current) return;
      setRows((all) => (next === 1 ? found : [...(all || []), ...found]));
      setPage(next);
      setMore(found.length === PAGE);
    } catch (e) {
      onError(e);
    }
  };
  useEffect(() => { setRows(null); load(); }, [status]);

  const review = async (id, action, body) => {
    setBusy(id);
    try {
      await api(`/attendance/replacements/${id}/${action}`, { method: 'POST', body });
      toast(action === 'approve' ? 'Student replaced' : 'Request rejected');
      await load();
    } catch (e) {
      if (e.status === 401 || e.status === 403) onError(e); else fail(e);
    }
    setBusy(null);
  };

  return (
    <Tabs tabs={STATES} active={status} onChange={setStatus}>
      {!rows ? <p className="muted">Loading…</p> : !rows.length && <p className="muted">Nothing here.</p>}
      <div className="grid">
        {rows?.map((r) => (
          <article className="card" key={r._id}>
            <h3>{r.eventName}</h3>
            <p>Old: {r.oldStudent.name} · {r.oldStudent.erp}</p>
            <p>New: {r.newStudentData.name} · {r.newStudentData.erp} · {r.newStudentData.enrollment} · {r.newStudentData.phone} · {r.newStudentData.email}</p>
            <p>By {r.facultyId?.name || 'removed faculty'}</p>
            <a href={`/api/v1/attendance/replacements/${r._id}/proof`} target="_blank" rel="noreferrer">
              <img className="proof" loading="lazy" alt="Written reason" src={`/api/v1/attendance/replacements/${r._id}/proof`} />
            </a>
            {r.rejectionReason && <p>Reason: {r.rejectionReason}</p>}
            {r.status === 'PENDING' && (
              <div className="row">
                <button className="btn btn--sm btn--alt" disabled={busy === r._id} onClick={() => confirm('Approve and swap these students?') && review(r._id, 'approve')}>Approve</button>
                <button className="btn btn--sm" disabled={busy === r._id} onClick={() => { const reason = prompt('Reason for rejection (required)'); if (reason) review(r._id, 'reject', { reason }); }}>Reject</button>
              </div>
            )}
          </article>
        ))}
      </div>
      {more && <button className="btn btn--ghost" onClick={() => load(page + 1)}>Load more</button>}
    </Tabs>
  );
}
