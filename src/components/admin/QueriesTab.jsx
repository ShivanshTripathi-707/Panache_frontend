/** Questions sent from the public Query page. */
import { useEffect, useState } from 'react';
import { api } from '../../services/api.js';
import { toast, fail } from '../../utils/toast.js';

const FILTERS = [['new', 'New'], ['resolved', 'Resolved'], ['all', 'All']];

export default function QueriesTab({ reload }) {
  const [queries, setQueries] = useState(null);
  const [filter, setFilter] = useState('new');

  const load = () => api('/admin/queries').then(setQueries).catch(fail);
  useEffect(() => { load(); }, []);

  const change = (promise, message) => promise.then(() => { toast(message); reload(); return load(); }).catch(fail);
  const shown = (queries || []).filter((q) => filter === 'all' || q.status === filter);

  return (
    <>
      <div className="tabs">
        {FILTERS.map(([key, label]) => <button key={key} className={`tab ${filter === key ? 'is-active' : ''}`} onClick={() => setFilter(key)}>{label}</button>)}
      </div>
      {!queries ? <p className="muted">Loading…</p> : !shown.length ? <p className="muted">No queries here.</p> : (
        <div className="grid">
          {shown.map((q) => (
            <article className="card" key={q._id}>
              <span className="tag">{q.role}</span> <span className="tag">{q.status}</span>
              <h3>{q.name}</h3>
              <p>{q.department} · <a href={`mailto:${q.email}`}>{q.email}</a></p>
              <p className="small">{new Date(q.createdAt).toLocaleString()}</p>
              <p className="qtext">{q.message}</p>
              <button className="btn-mini" onClick={() => change(api(`/admin/queries/${q._id}`, { method: 'PATCH', body: { status: q.status === 'new' ? 'resolved' : 'new' } }), 'Query updated')}>
                {q.status === 'new' ? 'Mark resolved' : 'Reopen'}
              </button>
              <button className="btn-mini btn-mini--danger" onClick={() => confirm('Delete this query?') && change(api(`/admin/queries/${q._id}`, { method: 'DELETE' }), 'Query deleted')}>Delete</button>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
