/** Student login (/student/login) and read-only dashboard (/student/dashboard) with team rosters. */
import { useEffect, useState } from 'react';
import { useNavigate, useLocation, Navigate } from 'react-router-dom';
import { api, logout } from '../services/api.js';
import { toast } from '../utils/toast.js';
import { remember, recall } from '../utils/session.js';
import LoginForm from '../components/forms/LoginForm.jsx';
import AlertsButton from '../components/ui/AlertsButton.jsx';
import { linkPush } from '../utils/push.js';
import './PagesStyles/StudentLogin.css'

export default function Student() {
  const navigate = useNavigate();
  const isDashboard = useLocation().pathname.endsWith('dashboard');
  const [me, setMe] = useState();

  useEffect(() => {
    if (!isDashboard) return;
    api('/student/me').then((data) => {
      setMe(data);
      remember('student', { name: data.name, enrollment: data.enrollment });
      linkPush().catch(() => {});
    }).catch((e) => {
      toast(e.message || 'Please log in again.', 'error');
      if (e.status === 401) navigate('/student/login');
    });
  }, [isDashboard, navigate]);

  if (!isDashboard) {
    if (recall('student')) return <Navigate to="/student/dashboard" replace />;
    return (
      <section className="page page--center">
        <LoginForm
          title="Student login" path="/student/login"
          onDone={() => { remember('student', {}); navigate('/student/dashboard'); }}
          fields={[{ name: 'email', label: 'College email ID', kind: 'email' }, { name: 'erp', label: 'ERP number', kind: 'password' }]}
        />
      </section>
    );
  }
  if (!me) return <div className="page">Loading…</div>;

  return (
    <section className="page">
      <div className="row">
        <div><h1>Hi {me.name}</h1><p className="muted">{me.enrollment} · {me.department}</p></div>
        <div className="row">
          <AlertsButton />
          <button className="btn btn--ghost" onClick={() => logout('student').then(() => navigate('/student/login'))}>Logout</button>
        </div>
      </div>

      {!me.registrations.length && <p className="muted">You are not registered for any event yet.</p>}
      {me.registrations.map((r) => (
        <article className="card card--wide" key={`${r.category}-${r.eventName}`}>
          <span className="tag">{r.category}</span>
          <h3>{r.eventName}</h3>
          <p>{[r.date, r.time, r.venue].filter(Boolean).join(' · ')}{r.hostName && ` · Host: ${r.hostName}`}</p>
          {r.team && <p><b>{r.team.teamName}</b> · Team ID <b>{r.team.teamId}</b> · {r.memberCount} / {r.team.maxSize} members</p>}
          {!r.team && <p>{r.memberCount} member(s) from your department</p>}
          {!!r.members.length && (
            <div className="table-wrap">
              <table>
                <thead><tr><th>Name</th><th>ERP</th><th>Enrollment</th><th>Phone</th></tr></thead>
                <tbody>{r.members.map((m) => <tr key={m.erp}><td>{m.name}</td><td>{m.erp}</td><td>{m.enrollment}</td><td>{m.phone}</td></tr>)}</tbody>
              </table>
            </div>
          )}
        </article>
      ))}
    </section>
  );
}
