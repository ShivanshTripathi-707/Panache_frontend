/**
 * Admin panel: login + dashboard shell. Each tab is its own component in components/admin/.
 * act() runs a request, reloads the data and ALWAYS shows a success or failure message.
 */
import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { api, logout } from '../services/api.js';
import { toast, fail } from '../utils/toast.js';
import { ADMIN } from '../config.js';
import LoginForm from '../components/forms/LoginForm.jsx';
import Tabs from '../components/ui/Tabs.jsx';
import OverviewTab from '../components/admin/OverviewTab.jsx';
import DepartmentsTab from '../components/admin/DepartmentsTab.jsx';
import EventsTab from '../components/admin/EventsTab.jsx';
import SeatsTab from '../components/admin/SeatsTab.jsx';
import FacultyTab from '../components/admin/FacultyTab.jsx';
import PendingTab from '../components/admin/PendingTab.jsx';
import StudentsTab from '../components/admin/StudentsTab.jsx';
import QueriesTab from '../components/admin/QueriesTab.jsx';
import { TermsTab, TeamsTab, DeletedTab, NoticesTab } from '../components/admin/ControlTabs.jsx';
import TeamTab from '../components/admin/TeamTab.jsx';

const DEFAULT_MESSAGE = { POST: 'Added', PUT: 'Saved', PATCH: 'Saved', DELETE: 'Deleted' };

export default function Admin() {
  const navigate = useNavigate();
  const isDashboard = useLocation().pathname.endsWith('dashboard');
  const [data, setData] = useState();
  const [tab, setTab] = useState('overview');

  const reload = () =>
    api('/admin/overview').then(setData).catch((e) => {
      toast(e.message || 'Please log in again.', 'error');
      navigate(ADMIN);
    });

  useEffect(() => { if (isDashboard) reload(); }, [isDashboard]);

  if (!isDashboard) {
    return (
      <section className="page page--center">
        <LoginForm title="Admin login" path="/admin/login" onDone={() => navigate(`${ADMIN}/dashboard`)}
          fields={[{ name: 'id', label: 'Admin ID', kind: 'text' }, { name: 'password', label: 'Password', kind: 'password' }]} />
      </section>
    );
  }
  if (!data) return <div className="page">Loading…</div>;

  /** Returns true when the server accepted the change. */
  const act = (path, method, body, okMessage) =>
    api(path, { method, body })
      .then(() => { toast(okMessage || DEFAULT_MESSAGE[method]); reload(); return true; })
      .catch((e) => { fail(e); return false; });

  const tabs = [
    { key: 'overview', label: 'Overview' },
    { key: 'departments', label: 'Departments' },
    { key: 'events', label: 'Events' },
    { key: 'seats', label: 'Seats' },
    { key: 'faculty', label: 'Faculty' },
    { key: 'pending', label: 'Pending', badge: data.pending.length },
    { key: 'students', label: 'Students' },
    { key: 'queries', label: 'Queries', badge: data.newQueries },
    { key: 'team', label: 'Team' },
    { key: 'eventTeams', label: 'Event teams' },
    { key: 'deleted', label: 'Deleted' },
    { key: 'terms', label: 'Faculty T&C' },
    { key: 'notices', label: 'Notifications' },
  ];
  const props = { data, act, reload };

  return (
    <section className="page">
      <div className="row">
        <h1>Admin</h1>
        <button className="btn btn--ghost" onClick={() => logout('admin').then(() => navigate(ADMIN))}>Logout</button>
      </div>

      <Tabs tabs={tabs} active={tab} onChange={setTab}>
        {tab === 'overview' && <OverviewTab {...props} />}
        {tab === 'departments' && <DepartmentsTab {...props} />}
        {tab === 'events' && <EventsTab {...props} />}
        {tab === 'seats' && <SeatsTab {...props} />}
        {tab === 'faculty' && <FacultyTab {...props} />}
        {tab === 'pending' && <PendingTab {...props} />}
        {tab === 'students' && <StudentsTab {...props} />}
        {tab === 'queries' && <QueriesTab {...props} />}
        {tab === 'team' && <TeamTab {...props} />}
        {tab === 'eventTeams' && <TeamsTab {...props} />}
        {tab === 'deleted' && <DeletedTab {...props} />}
        {tab === 'terms' && <TermsTab {...props} />}
        {tab === 'notices' && <NoticesTab {...props} />}
      </Tabs>
    </section>
  );
}
