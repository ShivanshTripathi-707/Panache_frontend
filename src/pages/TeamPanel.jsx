/** Team panel: add / delete team members. Address: see config.js (TEAM). */
import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { api } from '../services/api.js';
import { toast, fail } from '../utils/toast.js';
import { TEAM } from '../config.js';
import LoginForm from '../components/forms/LoginForm.jsx';
import MemberForm from '../components/team/MemberForm.jsx';

export default function TeamPanel() {
  const navigate = useNavigate();
  const isDashboard = useLocation().pathname.endsWith('dashboard');
  const [members, setMembers] = useState({ active: [], deleted: [] });
  const [categories, setCategories] = useState([]);

  const load = () => api('/team/members').then(setMembers).catch((e) => {
    toast(e.message || 'Please log in again.', 'error');
    navigate(TEAM);
  });

  useEffect(() => {
    if (!isDashboard) return;
    load();
    api('/team/categories').then((list) => setCategories(list.map((c) => c.name))).catch(fail);
  }, [isDashboard]);

  if (!isDashboard) {
    return (
      <section className="page page--center">
        <LoginForm title="Team login" path="/team/login" onDone={() => navigate(`${TEAM}/dashboard`)}
          fields={[{ name: 'id', label: 'Team ID', kind: 'text' }, { name: 'password', label: 'Password', kind: 'password' }]} />
      </section>
    );
  }

  const add = (values) =>
    api('/team/members', { method: 'POST', body: values })
      .then(() => { toast('Member added'); load(); return true; })
      .catch((e) => { fail(e); return false; });

  const remove = (id) =>
    api(`/team/members/${id}`, { method: 'DELETE' }).then(() => { toast('Member deleted'); load(); }).catch(fail);

  return (
    <section className="page">
      <div className="row">
        <h1>Team panel</h1>
        <button className="btn btn--ghost" onClick={() => api('/logout', { method: 'POST' }).then(() => navigate(TEAM))}>Logout</button>
      </div>

      <MemberForm categories={categories} onSubmit={add} />

      <div className="grid">
        {members.active.map((m) => (
          <article className="card" key={m._id}>
            <h3>{m.name}</h3>
            <p>{m.teamCategory}{m.position && ` · ${m.position}`}</p>
            <p>{m.phone}</p>
            <button className="btn-mini btn-mini--danger" onClick={() => confirm('Delete this member?') && remove(m._id)}>Delete</button>
          </article>
        ))}
      </div>

      {!!members.deleted.length && (
        <>
          <h2>Deleted members</h2>
          <div className="grid">
            {members.deleted.map((m) => <article className="card card--removed" key={m._id}><h3>{m.name}</h3><p>{m.teamCategory}</p></article>)}
          </div>
        </>
      )}
    </section>
  );
}
