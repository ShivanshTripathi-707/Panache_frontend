/** Add a team member. Used by the Team panel AND the Admin panel. onSubmit(values) must return a Promise. */
import { useState } from 'react';
import { TextField, EmailField, PhoneField } from '../ui/Fields.jsx';
import Select from '../ui/Select.jsx';

const BLANK = { name: '', email: '', phone: '', teamCategory: '', position: '' };

export default function MemberForm({ categories, onSubmit }) {
  const [form, setForm] = useState(BLANK);
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

  const submit = async (event) => {
    event.preventDefault();
    if (await onSubmit(form)) setForm(BLANK);   // clear only when the server accepted it
  };

  return (
    <form className="card form form--wide" onSubmit={submit}>
      <h3>Add team member</h3>
      <TextField label="Name" required value={form.name} onChange={set('name')} />
      <EmailField label="College email" value={form.email} onChange={set('email')} />
      <PhoneField value={form.phone} onChange={set('phone')} />
      <Select label="Team category" placeholder="Select a team category" value={form.teamCategory} onChange={set('teamCategory')} options={categories} />
      <TextField label="Position (optional)" value={form.position} onChange={set('position')} />
      <button className="btn">Add member</button>
    </form>
  );
}
