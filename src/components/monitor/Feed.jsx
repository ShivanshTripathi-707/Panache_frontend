/** The activity trail and the archive of removed students, with filters. Read only. */
import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../../services/api.js';
import { TextField } from '../ui/Fields.jsx';
import Select from '../ui/Select.jsx';

const MODULES = ['ADMIN', 'FACULTY', 'TEAM', 'LEADERBOARD', 'ATTENDANCE', 'REPLACEMENT'];
const ACTIONS = ['CREATED', 'EDITED', 'DELETED', 'APPROVED', 'REJECTED', 'LOGIN', 'LOGOUT', 'EMAIL_SENT', 'ATTENDANCE_MARKED'];
const options = (list) => list.map((value) => ({ value, label: value.replace(/_/g, ' ') }));

/** { from, to } pairs read as "a → b"; other values as they are. */
const show = (value) => {
  if (value === null || value === undefined || value === '') return '–';
  if (Array.isArray(value)) return value.map(show).join(', ');
  if (typeof value !== 'object') return String(value);
  if ('from' in value && 'to' in value) return `${show(value.from)} → ${show(value.to)}`;
  return Object.entries(value).map(([k, v]) => `${k} ${show(v)}`).join(', ');
};

/** Loads one page whenever the filters, the page or the refresh tick change. */
const usePage = (path, query, tick, onError) => {
  const [data, setData] = useState(null);
  const latest = useRef(0);
  useEffect(() => {
    const ticket = ++latest.current;
    const timer = setTimeout(() => {   // wait for typing to pause
      api(`${path}?${query}`).then((d) => ticket === latest.current && setData(d)).catch(onError);
    }, 250);
    return () => clearTimeout(timer);
  }, [path, query, tick, onError]);
  return data;
};

const Pager = ({ data, page, setPage }) => (
  <div className="row">
    <button className="btn btn--ghost btn--sm" disabled={page === 1} onClick={() => setPage(page - 1)}>Newer</button>
    <span className="muted small">Page {page}</span>
    <button className="btn btn--ghost btn--sm" disabled={!data?.hasMore} onClick={() => setPage(page + 1)}>Older</button>
  </div>
);

export default function Feed({ view, departments, tick, onError }) {
  const [q, setQ] = useState('');
  const [departmentId, setDepartment] = useState('');
  const [module, setModule] = useState('');
  const [action, setAction] = useState('');
  const [page, setPage] = useState(1);
  const activity = view === 'activity';

  const filter = useCallback((set) => (value) => { set(value); setPage(1); }, []);
  const query = new URLSearchParams(Object.entries({ q, departmentId, page, ...(activity && { module, action }) }).filter(([, v]) => v)).toString();
  const data = usePage(`/monitor/${view}`, query, tick, onError);

  return (
    <>
      <div className="filters">
        <TextField label="Search name, ERP or enrollment" type="search" required={false} value={q} onChange={filter(setQ)} />
        <Select label="Department" placeholder="All departments" required={false} value={departmentId} onChange={filter(setDepartment)}
          options={departments.map((d) => ({ value: d.id, label: d.name }))} />
        {activity && <Select label="Panel" placeholder="All panels" required={false} value={module} onChange={filter(setModule)} options={options(MODULES)} />}
        {activity && <Select label="Action" placeholder="All actions" required={false} value={action} onChange={filter(setAction)} options={options(ACTIONS)} />}
      </div>

      {!data && <p className="muted">Loading…</p>}
      {data && !data.items.length && <p className="muted">Nothing matches.</p>}
      <ul className="feed">
        {data?.items.map((r) => (
          <li key={r._id}>
            <time dateTime={r.createdAt}>{new Date(r.createdAt).toLocaleString()}</time>
            {activity ? (
              <div>
                <span className="tag">{r.module}</span><span className={`tag ${['DELETED', 'REJECTED'].includes(r.action) ? 'tag--bad' : ''}`}>{r.action?.replace(/_/g, ' ')}</span>
                <p><b>{r.targetLabel || r.targetType}</b></p>
                <p className="muted small">By {r.actorName} ({r.actorRole}){r.departmentName && `. Department: ${r.departmentName}`}</p>
                {r.changes && <p className="small">{Object.entries(r.changes).map(([k, v]) => `${k}: ${show(v)}`).join('; ')}</p>}
              </div>
            ) : (
              <div>
                <p><b>{r.name}</b> · ERP {r.erp} · {r.enrollment}</p>
                <p className="muted small">{r.department} · {r.eventName || r.registrations?.map((x) => x.eventName).join(', ')} · removed by {r.deletedByRole}</p>
              </div>
            )}
          </li>
        ))}
      </ul>
      {data && <Pager data={data} page={page} setPage={setPage} />}
    </>
  );
}
