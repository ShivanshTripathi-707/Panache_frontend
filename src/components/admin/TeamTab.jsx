/** Team: rename / delete categories and members. Adding is done in the Team panel. */

export default function TeamTab({ data, act }) {
  return (
    <>
      <div className="card card--wide">
        <h3>Team categories</h3>
        <p className="muted small">Add categories and members in the Team panel.</p>
        {data.teamCategories.map((c) => (
          <p key={c._id}>
            <span className="tag">{c.name}</span>
            <button className="btn-mini" onClick={() => { const name = prompt('Rename category', c.name); if (name) act(`/admin/team-categories/${c._id}`, 'PUT', { name }, 'Category renamed'); }}>Rename</button>
            <button className="btn-mini btn-mini--danger" onClick={() => confirm(`Delete category "${c.name}"?`) && act(`/admin/team-categories/${c._id}`, 'DELETE')}>Delete</button>
          </p>
        ))}
      </div>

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
