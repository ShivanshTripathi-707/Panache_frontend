/** Read-only monitoring dashboard: charts, event registrations, activity trail and removed students. */
import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { api, logout } from '../services/api.js';
import { fail } from '../utils/toast.js';
import { MONITOR } from '../config.js';
import LoginForm from '../components/forms/LoginForm.jsx';
import Tabs from '../components/ui/Tabs.jsx';
import BarChart from '../components/monitor/Charts.jsx';
import Feed from '../components/monitor/Feed.jsx';

const REFRESH_MS = 30_000;
const TABS = [
  { key: 'charts', label: 'Departments' }, { key: 'events', label: 'Events' },
  { key: 'activity', label: 'Activity' }, { key: 'removed', label: 'Removed students' },
];

function Events({ events }) {
  if (!events.length) return <p className="muted">No events yet.</p>;
  return (
    <>
      <div className="charts">
        {[['Normal events', false], ['Team events', true]].map(([title, team]) => (
          <BarChart key={title} title={`${title}: registrations`} empty="No registrations yet."
            rows={events.filter((e) => e.isTeamEvent === team)} series={[{ key: 'registered', label: 'Registered' }]} />
        ))}
      </div>
      <div className="card table-wrap">
        <table>
          <thead><tr><th>Event</th><th>Category</th><th>Type</th><th>Registered</th><th>Teams</th><th>Present</th><th>Absent</th><th>Not marked</th></tr></thead>
          <tbody>
            {events.map((e) => (
              <tr key={e.id}>
                <td>{e.name}</td><td>{e.category}</td><td>{e.isTeamEvent ? 'Team' : 'Normal'}</td><td>{e.registered}</td>
                <td>{e.isTeamEvent ? e.teams : '–'}</td><td>{e.present}</td><td>{e.absent}</td><td>{e.registered - e.present - e.absent}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default function MonitorPanel() {
  const navigate = useNavigate();
  const isDashboard = useLocation().pathname.endsWith('dashboard');
  const [data, setData] = useState(null);
  const [tab, setTab] = useState('charts');
  const [tick, setTick] = useState(0);
  const [loading, setLoading] = useState(false);

  const onError = useCallback((e) => { fail(e); if (e.status === 401) navigate(MONITOR); }, [navigate]);

  useEffect(() => {
    if (!isDashboard) return undefined;
    setLoading(true);
    api('/monitor/summary').then(setData).catch(onError).finally(() => setLoading(false));
    return undefined;
  }, [isDashboard, tick, onError]);

  // refreshes by itself while the tab is in front
  useEffect(() => {
    if (!isDashboard) return undefined;
    const timer = setInterval(() => !document.hidden && setTick((t) => t + 1), REFRESH_MS);
    return () => clearInterval(timer);
  }, [isDashboard]);

  if (!isDashboard) {
    return (
      <section className="page page--center">
        <LoginForm title="Monitoring login" path="/monitor/login" onDone={() => navigate(`${MONITOR}/dashboard`)}
          fields={[{ name: 'id', label: 'Monitor ID', kind: 'text' }, { name: 'password', label: 'Password', kind: 'password' }]} />
      </section>
    );
  }
  if (!data) return <div className="page">Loading…</div>;

  const departments = data.departments.map((d) => ({ ...d, ...d.replacements, id: d.id, name: d.name }));

  return (
    <section className="page">
      <div className="row">
        <div>
          <h1>Live monitor</h1>
          <p className="muted small" role="status">
            {loading ? 'Refreshing…' : `Updated ${new Date(data.generatedAt).toLocaleTimeString()}. Refreshes every 30 seconds.`}
          </p>
        </div>
        <div className="row">
          <button className="btn btn--ghost btn--sm" onClick={() => setTick((t) => t + 1)}>Refresh now</button>
          <button className="btn btn--ghost btn--sm" onClick={() => logout('monitor').then(() => navigate(MONITOR))}>Logout</button>
        </div>
      </div>

      <Tabs tabs={TABS} active={tab} onChange={setTab}>
        {tab === 'charts' && (
          <div className="charts">
            <BarChart title="Participation (students)" highlight rows={departments} series={[{ key: 'students', label: 'Students' }]} empty="No students yet." />
            <BarChart title="Event entries" highlight rows={departments} series={[{ key: 'entries', label: 'Entries' }]} empty="No entries yet." />
            <BarChart title="Queries" highlight rows={departments} series={[{ key: 'queries', label: 'Queries' }]} empty="No queries yet." />
            <BarChart title="Replacements" rows={departments} empty="No replacement requests yet."
              series={[{ key: 'approved', label: 'Approved', className: 'bar--ok' }, { key: 'pending', label: 'Pending', className: 'bar--wait' }, { key: 'rejected', label: 'Rejected', className: 'bar--no' }]} />
          </div>
        )}
        {tab === 'events' && <Events events={data.events} />}
        {(tab === 'activity' || tab === 'removed') && <Feed key={tab} view={tab} departments={data.departments} tick={tick} onError={onError} />}
      </Tabs>
    </section>
  );
}
