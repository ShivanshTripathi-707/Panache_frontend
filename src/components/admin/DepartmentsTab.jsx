/**
 * Departments: add, rename, delete, how many events / categories a student may play, faculty login switch.
 * "Special" department: its students may choose ALL their events from the same category.
 */
import { useState } from 'react';
import { TextField } from '../ui/Fields.jsx';

const BLANK = { name: '', maxCategories: '2', allowSameCategory: false };

export default function DepartmentsTab({ data, act }) {
  const [form, setForm] = useState(BLANK);
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

  const add = async (event) => {
    event.preventDefault();
    const body = { name: form.name, maxCategories: Number(form.maxCategories), allowSameCategory: form.allowSameCategory };
    if (await act('/admin/departments', 'POST', body, 'Department added')) setForm(BLANK);
  };

  return (
    <>
      <form className="card form form--wide" onSubmit={add}>
        <h3>Add department</h3>
        <TextField label="Department name" required value={form.name} onChange={set('name')} />
        <label className="field">
          <span>{form.allowSameCategory ? 'How many events one student may play' : 'How many categories one student may play in'}</span>
          <select className="select" value={form.maxCategories} onChange={(e) => set('maxCategories')(e.target.value)}>
            {[1, 2, 3].map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </label>
        <label className="check">
          <input type="checkbox" checked={form.allowSameCategory} onChange={(e) => set('allowSameCategory')(e.target.checked)} />
          Special department (can choose all its events from the same category)
        </label>
        <button className="btn">Add department</button>
      </form>

      <div className="grid">
        {data.departments.map((d) => (
          <article className="card" key={d._id}>
            <h3>{d.name} {d.allowSameCategory && <span className="tag">Special</span>}</h3>

            <label className="field">
              <span>{d.allowSameCategory ? 'Events one student may play' : 'Categories one student may play in'}</span>
              <select className="select" value={d.maxCategories} onChange={(e) => act(`/admin/departments/${d._id}`, 'PUT', { maxCategories: Number(e.target.value) }, 'Limit saved')}>
                {[1, 2, 3].map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </label>

            <label className="check">
              <input type="checkbox" checked={Boolean(d.allowSameCategory)}
                onChange={(e) => act(`/admin/departments/${d._id}`, 'PUT', { allowSameCategory: e.target.checked }, e.target.checked ? 'Marked as special department' : 'Special department turned off')} />
              Special (events may be from the same category)
            </label>

            <label className="check">
              <input type="checkbox" checked={d.facultyLoginAllowed}
                onChange={(e) => act(`/admin/departments/${d._id}`, 'PUT', { facultyLoginAllowed: e.target.checked }, e.target.checked ? 'Faculty login allowed' : 'Faculty login blocked')} />
              Faculty login allowed
            </label>

            <button className="btn-mini" onClick={() => { const next = prompt('Rename department', d.name); if (next) act(`/admin/departments/${d._id}`, 'PUT', { name: next }, 'Department renamed'); }}>Rename</button>
            <button className="btn-mini btn-mini--danger" onClick={() => confirm(`Delete ${d.name}? Its seats and leaderboard row are removed too.`) && act(`/admin/departments/${d._id}`, 'DELETE')}>Delete</button>
          </article>
        ))}
      </div>
    </>
  );
}
