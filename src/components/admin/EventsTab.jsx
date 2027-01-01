/** Events: add, edit and delete, with a date-time picker, venue and team settings. */
import { useState } from 'react';
import { CATEGORIES } from '../../config.js';
import { TextField } from '../ui/Fields.jsx';
import Select from '../ui/Select.jsx';

const BLANK = { name: '', category: '', startsAt: '', venue: '', hostName: '', isSpecial: false, isTeamEvent: false, teamSize: 5 };

/** stored date -> value of <input type="datetime-local"> (the browser's own time zone) */
const toLocal = (date) => (date ? new Date(new Date(date) - new Date(date).getTimezoneOffset() * 60000).toISOString().slice(0, 16) : '');

export default function EventsTab({ data, act }) {
  const [form, setForm] = useState(BLANK);
  const [editing, setEditing] = useState(null);
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));
  const reset = () => { setForm(BLANK); setEditing(null); };

  const save = async (event) => {
    event.preventDefault();
    const body = { ...form, startsAt: form.startsAt ? new Date(form.startsAt).toISOString() : '' };
    const ok = await act(editing ? `/admin/events/${editing}` : '/admin/events', editing ? 'PUT' : 'POST', body, editing ? 'Event saved' : 'Event added');
    if (ok) reset();
  };

  const edit = (e) => {
    setEditing(e._id);
    setForm({ ...BLANK, ...Object.fromEntries(Object.keys(BLANK).map((k) => [k, e[k] ?? BLANK[k]])), startsAt: toLocal(e.startsAt) });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <form className="card form form--wide" onSubmit={save}>
        <h3>{editing ? 'Edit event' : 'Add event'}</h3>
        <TextField label="Event name" required value={form.name} onChange={set('name')} />
        <Select label="Category" placeholder="Select a category" value={form.category} onChange={set('category')} options={CATEGORIES} />
        <TextField label="Date and time" type="datetime-local" required={!editing} value={form.startsAt} onChange={set('startsAt')} />
        <TextField label="Venue" required value={form.venue} onChange={set('venue')} />
        <TextField label="Host name" required value={form.hostName} onChange={set('hostName')} />

        <label className="check">
          <input type="checkbox" checked={form.isSpecial} onChange={(e) => set('isSpecial')(e.target.checked)} />
          Special event (extra: it does not use up a student's category limit)
        </label>
        <label className="check">
          <input type="checkbox" checked={form.isTeamEvent} onChange={(e) => set('isTeamEvent')(e.target.checked)} />
          Team event
        </label>
        {form.isTeamEvent && <TextField label="Team size" type="number" min={2} max={100} required value={form.teamSize} onChange={set('teamSize')} />}

        <div className="row">
          <button className="btn">{editing ? 'Save event' : 'Add event'}</button>
          {editing && <button type="button" className="btn btn--ghost" onClick={reset}>Cancel</button>}
        </div>
      </form>

      <div className="grid">
        {data.events.map((e) => (
          <article className="card" key={e._id}>
            <span className="tag">{e.category}</span> {e.isSpecial && <span className="tag">Special</span>} {e.isTeamEvent && <span className="tag">Team of {e.teamSize}</span>}
            <h3>{e.name}</h3>
            <p>{e.date} {e.time} · {e.venue}</p>
            <button className="btn-mini" onClick={() => edit(e)}>Edit</button>
            <button className="btn-mini btn-mini--danger" onClick={() => confirm(`Delete ${e.name}?`) && act(`/admin/events/${e._id}`, 'DELETE', undefined, 'Event deleted')}>Delete</button>
          </article>
        ))}
      </div>
    </>
  );
}
