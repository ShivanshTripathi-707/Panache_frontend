/**
 * Add team members: fill ONE form, "Add to list", repeat, then "Submit all" (one request, saved together or not at all).
 * Nothing is sent to the server until then. The list is kept in this browser so a refresh does not lose it.
 */
import { useEffect, useState } from 'react';
import { TextField, EmailField, PhoneField } from '../ui/Fields.jsx';
import Select from '../ui/Select.jsx';
import { toast } from '../../utils/toast.js';
import { isEmail, isPhone, MSG } from '../../utils/inputs.js';

const BLANK = { name: '', email: '', phone: '', teamCategory: '', position: '' };
const STORE = 'panache:team:staged';
const MAX = 100;

const saved = () => {
  try {
    const list = JSON.parse(localStorage.getItem(STORE));
    return Array.isArray(list) ? list.filter((r) => r && typeof r.email === 'string') : [];
  } catch {
    return [];
  }
};

export default function MemberForm({ categories, onSubmit }) {
  const [draft, setDraft] = useState(BLANK);
  const [staged, setStaged] = useState(saved);
  const [editing, setEditing] = useState(null);   // index of the listed member being changed
  const [busy, setBusy] = useState(false);
  const set = (field) => (value) => setDraft((d) => ({ ...d, [field]: value }));

  useEffect(() => { try { localStorage.setItem(STORE, JSON.stringify(staged)); } catch { /* no storage */ } }, [staged]);

  const add = (event) => {
    event.preventDefault();
    const row = { ...draft, name: draft.name.trim(), email: draft.email.trim().toLowerCase(), position: draft.position.trim() };
    if (!row.name) return toast('Name is required.', 'error');
    if (!isEmail(row.email)) return toast(MSG.email, 'error');
    if (!isPhone(row.phone)) return toast(MSG.phone, 'error');
    if (!row.teamCategory) return toast('Please select a team category.', 'error');
    if (staged.some((s, i) => i !== editing && s.email === row.email)) return toast('This email is already in the list.', 'error');
    if (editing === null && staged.length >= MAX) return toast(`Submit the list first (at most ${MAX}).`, 'error');

    setStaged(editing === null ? [...staged, row] : staged.map((s, i) => (i === editing ? row : s)));
    setEditing(null);
    setDraft({ ...BLANK, teamCategory: row.teamCategory });   // the next person is usually in the same team
  };

  const edit = (i) => { setEditing(i); setDraft(staged[i]); };
  const remove = (i) => {
    setStaged(staged.filter((_, j) => j !== i));
    if (editing !== null) { setEditing(null); setDraft(BLANK); }
  };

  const submit = async () => {
    setBusy(true);
    if (await onSubmit(staged)) { setStaged([]); setEditing(null); setDraft(BLANK); }
    setBusy(false);
  };

  return (
    <>
      <form className="card form form--wide" onSubmit={add}>
        <h3>{editing === null ? 'Add team member' : 'Edit listed member'}</h3>
        <TextField label="Name" required value={draft.name} onChange={set('name')} />
        <EmailField label="College email" value={draft.email} onChange={set('email')} />
        <PhoneField value={draft.phone} onChange={set('phone')} />
        <Select label="Team category" placeholder="Select a team category" value={draft.teamCategory} onChange={set('teamCategory')} options={categories} />
        <TextField label="Position (optional)" required={false} value={draft.position} onChange={set('position')} />
        <div className="row">
          <button className="btn btn--alt" disabled={busy}>{editing === null ? 'Add to list' : 'Update in list'}</button>
          {editing !== null && <button type="button" className="btn btn--ghost" onClick={() => { setEditing(null); setDraft(BLANK); }}>Cancel</button>}
        </div>
      </form>

      {!!staged.length && (
        <div className="card card--wide">
          <h3>Waiting to be submitted ({staged.length})</h3>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Name</th><th>Team</th><th>Position</th><th>Phone</th><th>Email</th><th /></tr></thead>
              <tbody>
                {staged.map((s, i) => (
                  <tr key={s.email}>
                    <td>{s.name}</td><td>{s.teamCategory}</td><td>{s.position || '–'}</td><td>{s.phone}</td><td>{s.email}</td>
                    <td>
                      <button className="btn-mini" disabled={busy} onClick={() => edit(i)}>Edit</button>
                      <button className="btn-mini btn-mini--danger" disabled={busy} onClick={() => remove(i)}>Remove</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button className="btn" disabled={busy || editing !== null} onClick={submit}>{busy ? 'Saving…' : `Submit all (${staged.length})`}</button>
        </div>
      )}
    </>
  );
}
