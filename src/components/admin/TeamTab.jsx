/** Team: manage categories (add / rename / delete) and members. */
import { useState } from 'react';
import { TextField } from '../ui/Fields.jsx';
import MemberForm from '../team/MemberForm.jsx';

export default function TeamTab({ data, act }) {
  const [category, setCategory] = useState('');

  const addCategory = async (event) => {
    event.preventDefault();
    if (await act('/admin/team-categories', 'POST', { name: category }, 'Category added')) setCategory('');
  };

  return (
    <>
      <div className="card card--wide">
        <h3>Team categories</h3>
        <p className="muted small">They appear in the Team panel and on the public Team page.</p>
        <form className="row" onSubmit={addCategory}>
          <TextField label="New category" required placeholder="e.g. Decoration Team" value={category} onChange={setCategory} />
          <button className="btn btn--alt">Add category</button>
        </form>
        {data.teamCategories.map((c) => (
          <p key={c._id}>
            <span className="tag">{c.name}</span>
            <button className="btn-mini" onClick={() => { const name = prompt('Rename category', c.name); if (name) act(`/admin/team-categories/${c._id}`, 'PUT', { name }, 'Category renamed'); }}>Rename</button>
            <button className="btn-mini btn-mini--danger" onClick={() => confirm(`Delete category "${c.name}"?`) && act(`/admin/team-categories/${c._id}`, 'DELETE')}>Delete</button>
          </p>
        ))}
      </div>

      <MemberForm categories={data.teamCategories.map((c) => c.name)} onSubmit={(values) => act('/admin/team-members', 'POST', values, 'Member added')} />

      <div className="grid">
        {data.team.map((t) => (
          <article className="card" key={t._id}>
            <h3>{t.name}</h3>
            <p>{t.teamCategory} · {t.phone}</p>
            <button className="btn-mini btn-mini--danger" onClick={() => confirm(`Delete ${t.name}?`) && act(`/admin/team-members/${t._id}`, 'DELETE')}>Delete</button>
          </article>
        ))}
      </div>
    </>
  );
}
