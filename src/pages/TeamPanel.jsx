/** Team panel: add categories, bulk-add and delete team members. Address: see config.js (TEAM). */
import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { api, logout } from '../services/api.js';
import { toast, fail } from '../utils/toast.js';
import { TEAM } from '../config.js';
import PanelLogin from '../components/panel/PanelLogin.jsx';
import { TextField } from '../components/ui/Fields.jsx';
import MemberForm from '../components/team/MemberForm.jsx';

export default function TeamPanel() {
  const navigate = useNavigate();
  const isDashboard = useLocation().pathname.endsWith('dashboard');
  const [members, setMembers] = useState({ active: [], deleted: [] });
  const [categories, setCategories] = useState([]);

  const [category, setCategory] = useState('');
  const loadCategories = () => api('/team/categories').then((list) => setCategories(list.map((c) => c.name))).catch(leaveOn);
  const leaveOn = (e) => { fail(e); if (e.status === 401 || e.status === 403) navigate(TEAM); };

  const load = () => api('/team/members').then(setMembers).catch((e) => {
    toast(e.message || 'Please log in again.', 'error');
    navigate(TEAM);
  });

  useEffect(() => {
    if (!isDashboard) return;
    load();
    loadCategories();
  }, [isDashboard]);

  if (!isDashboard) {
    return <PanelLogin title="Team login" path="/team/login" onDone={() => navigate(`${TEAM}/dashboard`)} />;
  }

  const addCategory = (event) => {
    event.preventDefault();
    api('/team/categories', { method: 'POST', body: { name: category } })
      .then(() => { toast('Category added'); setCategory(''); loadCategories(); }).catch(leaveOn);
  };

  const add = (rows) =>
    api('/team/members/bulk', { method: 'POST', body: { members: rows } })
      .then((r) => { toast(`${r.saved} member(s) added`); load(); return true; })
      .catch((e) => { leaveOn(e); return false; });

  const remove = (id) =>
    api(`/team/members/${id}`, { method: 'DELETE' }).then(() => { toast('Member deleted'); load(); }).catch(leaveOn);

  return (
    <section className="page">
      <div className="row">
        <h1>Team panel</h1>
        <button className="btn btn--ghost" onClick={() => logout('team').then(() => navigate(TEAM))}>Logout</button>
      </div>

      <form className="card form form--wide" onSubmit={addCategory}>
        <h3>Add team category</h3>
        <TextField label="Category name" required placeholder="e.g. DECORATION TEAM" value={category} onChange={setCategory} />
        <button className="btn btn--alt">Add category</button>
      </form>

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
