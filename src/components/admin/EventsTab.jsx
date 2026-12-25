/** Events: add and delete. The category dropdown starts on "Select a category". */
import { useState } from 'react';
import { CATEGORIES } from '../../config.js';
import { TextField } from '../ui/Fields.jsx';
import Select from '../ui/Select.jsx';

const BLANK = { name: '', category: '', date: '', time: '', venue: '', hostName: '', isSpecial: false };

export default function EventsTab({ data, act }) {
  const [form, setForm] = useState(BLANK);
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

  const add = async (event) => {
    event.preventDefault();
    if (await act('/admin/events', 'POST', form, 'Event added')) setForm(BLANK);
  };

  return (
    <>
      <form className="card form form--wide" onSubmit={add}>
        <h3>Add event</h3>
        <TextField label="Event name" required value={form.name} onChange={set('name')} />
        <Select label="Category" placeholder="Select a category" value={form.category} onChange={set('category')} options={CATEGORIES} />
        <TextField label="Date" required value={form.date} onChange={set('date')} placeholder="e.g. 23 Jan 2027" />
        <TextField label="Time" required value={form.time} onChange={set('time')} placeholder="e.g. 10:00 AM" />
        <TextField label="Venue" required value={form.venue} onChange={set('venue')} />
        <TextField label="Host name" required value={form.hostName} onChange={set('hostName')} />

        <label className="check">
          <input type="checkbox" checked={form.isSpecial} onChange={(e) => set('isSpecial')(e.target.checked)} />
          Special event (extra: it does not use up a student's category limit)
        </label>

        <button className="btn">Add event</button>
      </form>

      <div className="grid">
        {data.events.map((e) => (
          <article className="card" key={e._id}>
            <span className="tag">{e.category}</span> {e.isSpecial && <span className="tag">Special</span>}
            <h3>{e.name}</h3>
            <p>{e.date} {e.time} · {e.venue}</p>
            <button className="btn-mini btn-mini--danger" onClick={() => confirm(`Delete ${e.name}?`) && act(`/admin/events/${e._id}`, 'DELETE', undefined, 'Event deleted')}>Delete</button>
          </article>
        ))}
      </div>
    </>
  );
}
