/** Combine 2 or more departments under one name; the leaderboard shows it as "Name (count)", e.g. Frozen (3). */
import { useState } from 'react';
import { api } from '../../services/api.js';
import { toast, fail } from '../../utils/toast.js';
import { TextField } from '../ui/Fields.jsx';
import Alert from '../ui/Alert.jsx';

export default function GroupsTab({ data, onData }) {
  const [name, setName] = useState('');
  const [ids, setIds] = useState(new Set());
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState('');
  const [error, setError] = useState();

  const groups = data.entries.filter((e) => e.kind === 'group');
  const available = data.departments.filter((d) => (!d.groupId || d.groupId === editing) && d.name.toLowerCase().includes(search.toLowerCase()));

  const reset = () => { setName(''); setIds(new Set()); setEditing(null); setError(); };

  const save = async (event) => {
    event.preventDefault();
    setError();
    try {
      const body = { name, departmentIds: [...ids] };
      onData(await api(editing ? `/leaderboard/groups/${editing}` : '/leaderboard/groups', { method: editing ? 'PUT' : 'POST', body }));
      toast(editing ? 'Group updated' : 'Group created');
      reset();
    } catch (e) {
      setError(e);
    }
  };

  const edit = (group) => {
    setEditing(group.id);
    setName(group.baseName);
    setIds(new Set(group.members.map((m) => m.id)));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const remove = (group) => {
    if (!confirm(`Delete group "${group.baseName}"? Its departments will be listed separately again.`)) return;
    api(`/leaderboard/groups/${group.id}`, { method: 'DELETE' }).then((d) => { onData(d); toast('Group deleted'); }).catch(fail);
  };

  const toggle = (id) => setIds((current) => { const next = new Set(current); next.has(id) ? next.delete(id) : next.add(id); return next; });

  return (
    <>
      <form className="card form form--wide" onSubmit={save}>
        <h2>{editing ? 'Edit combined group' : 'Combine departments'}</h2>
        <p className="muted small">Pick 2 or more departments and give them one common name. Example: Frozen (3) means 3 departments are combined.</p>
        <TextField label="Common name" required maxLength={60} placeholder="e.g. Frozen" value={name} onChange={setName} />
        <TextField label="Search departments" type="search" required={false} value={search} onChange={setSearch} />

        <div className="pick-list">
          {available.map((d) => (
            <label className="check" key={d._id}>
              <input type="checkbox" checked={ids.has(d._id)} onChange={() => toggle(d._id)} />{d.name}
            </label>
          ))}
          {!available.length && <p className="muted">No departments to show.</p>}
        </div>
        <p className="muted small">{ids.size} selected</p>

        {error && <Alert title={error.message} />}
        <div className="row">
          <button className="btn">{editing ? 'Save group' : 'Create group'}</button>
          {editing && <button type="button" className="btn btn--ghost" onClick={reset}>Cancel</button>}
        </div>
      </form>

      <h2>Combined groups</h2>
      {!groups.length && <p className="muted">No combined groups yet.</p>}
      <div className="grid">
        {groups.map((g) => (
          <article className="card" key={g.id}>
            <h3>{g.name}</h3>
            <p>{g.members.map((m) => m.name).join(', ')}</p>
            <button className="btn-mini" onClick={() => edit(g)}>Edit</button>
            <button className="btn-mini btn-mini--danger" onClick={() => remove(g)}>Delete</button>
          </article>
        ))}
      </div>
    </>
  );
}
