/** Tech-team attendance: pick an event, search by name / ERP / enrollment, mark Present or Absent. */
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { api, logout } from '../services/api.js';
import { fail } from '../utils/toast.js';
import { ATTENDANCE } from '../config.js';
import PanelLogin from '../components/panel/PanelLogin.jsx';
import Replacements from '../components/attendance/Replacements.jsx';
import Tabs from '../components/ui/Tabs.jsx';
import { TextField } from '../components/ui/Fields.jsx';
import Select from '../components/ui/Select.jsx';

const SHOWN = 200;

export default function AttendancePanel() {
  const navigate = useNavigate();
  const isDashboard = useLocation().pathname.endsWith('dashboard');
  const [events, setEvents] = useState([]);
  const [eventId, setEventId] = useState('');
  const [rows, setRows] = useState(null);
  const [search, setSearch] = useState('');
  const [me, setMe] = useState(null);
  const [tab, setTab] = useState('attendance');

  const leaveOn = (e) => { fail(e); if (e.status === 401 || e.status === 403) navigate(ATTENDANCE); };
  const loadMe = () => api('/attendance/me').then(setMe).catch(leaveOn);
  // a 403 can mean only one permission was taken away: ask what is still allowed
  const onError = (e) => {
    fail(e);
    if (e.status === 401) navigate(ATTENDANCE);
    if (e.status === 403) { setTab('attendance'); loadMe(); }
  };

  useEffect(() => {
    if (!isDashboard) return;
    setMe(null);
    loadMe();
    api('/attendance/events').then(setEvents).catch(onError);
  }, [isDashboard]);
  useEffect(() => {
    setRows(null);
    if (!eventId) return undefined;
    let current = true;   // ignore a slow answer for an event that is no longer selected
    api(`/attendance/events/${eventId}/students`).then((d) => current && setRows(d)).catch(onError);
    return () => { current = false; };
  }, [eventId]);

  if (!isDashboard) {
    return <PanelLogin title="Attendance login" path="/attendance/login" onDone={() => navigate(`${ATTENDANCE}/dashboard`)} />;
  }

  const mark = (id, status) =>
    api(`/attendance/events/${eventId}/students/${id}`, { method: 'PUT', body: { status } })
      .then(() => setRows((all) => all.map((r) => (r._id === id ? { ...r, status } : r))))
      .catch(onError);

  const event = events.find((e) => e._id === eventId);
  const needle = search.trim().toLowerCase();
  const shown = (rows || []).filter((r) => !needle || `${r.name} ${r.erp} ${r.enrollment}`.toLowerCase().includes(needle));
  const count = (status) => (rows || []).filter((r) => r.status === status).length;

  return (
    <section className="page">
      <div className="row">
        <h1>Attendance</h1>
        <button className="btn btn--ghost" onClick={() => logout('attendance').then(() => navigate(ATTENDANCE))}>Logout</button>
      </div>
      {me?.canHandleReplacements && (
        <Tabs tabs={[{ key: 'attendance', label: 'Attendance' }, { key: 'replacements', label: 'Replacements' }]} active={tab} onChange={setTab} />
      )}
      {tab === 'replacements' && me?.canHandleReplacements ? <Replacements onError={onError} /> : (
        <>
      <Select label="Event" placeholder="Select an event" value={eventId} onChange={setEventId}
        options={events.map((e) => ({ value: e._id, label: `${e.category}: ${e.name}` }))} />
      {event && <p className="muted">{[event.date, event.time, event.venue].filter(Boolean).join(' · ')}</p>}

      {rows && (
        <>
          <p><b>Total {rows.length} · Present {count('PRESENT')} · Absent {count('ABSENT')} · Pending {count(null)}</b></p>
          <TextField label="Search" type="search" required={false} placeholder="Name, ERP or enrollment…" value={search} onChange={setSearch} />
          {shown.length > SHOWN && <p className="muted small">Showing the first {SHOWN}. Search to narrow down.</p>}
          <div className="grid">
            {shown.slice(0, SHOWN).map((r) => (
              <article className="card" key={r._id}>
                <h3>{r.name}</h3>
                <p>ERP {r.erp} · {r.enrollment}</p>
                <p>{r.department}</p>
                {r.teamId && <span className="tag">{r.teamId} · {r.teamName}</span>}
                <div className="row">
                  <button className={`btn btn--sm ${r.status === 'PRESENT' ? 'btn--alt' : 'btn--ghost'}`} onClick={() => mark(r._id, 'PRESENT')}>Present</button>
                  <button className={`btn btn--sm ${r.status === 'ABSENT' ? '' : 'btn--ghost'}`} onClick={() => mark(r._id, 'ABSENT')}>Absent</button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
        </>
      )}
    </section>
  );
}
