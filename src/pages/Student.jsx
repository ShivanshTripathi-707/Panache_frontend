/** Student login (/student/login) and read-only dashboard (/student/dashboard). */
import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { api } from '../services/api.js';
import { toast } from '../utils/toast.js';
import LoginForm from '../components/forms/LoginForm.jsx';

export default function Student() {
  const navigate = useNavigate();
  const isDashboard = useLocation().pathname.endsWith('dashboard');
  const [me, setMe] = useState();

  useEffect(() => {
    if (!isDashboard) return;
    api('/student/me').then(setMe).catch((e) => {
      toast(e.message || 'Please log in again.', 'error');
      navigate('/student/login');
    });
  }, [isDashboard, navigate]);

  if (!isDashboard) {
    return (
      <section className="page page--center">
        <LoginForm
          title="Student login" path="/student/login" onDone={() => navigate('/student/dashboard')}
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
        <button className="btn btn--ghost" onClick={() => api('/logout', { method: 'POST' }).then(() => navigate('/student/login'))}>Logout</button>
      </div>

      {!me.registrations.length && <p className="muted">You are not registered for any event yet.</p>}
      <div className="grid">
        {me.registrations.map((r, i) => (
          <article className="card" key={i}>
            <span className="tag">{r.category}</span>
            <h3>{r.eventId?.name || r.eventName}</h3>
            <p>{r.eventId?.date} · {r.eventId?.time}</p>
            <p>{r.eventId?.venue} · Host: {r.eventId?.hostName}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
