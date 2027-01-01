/** Smaller admin tabs: Terms & Conditions, event teams, deleted students, notifications. */
import { useEffect, useState } from 'react';
import { api } from '../../services/api.js';
import { fail } from '../../utils/toast.js';
import { TextField, TextArea } from '../ui/Fields.jsx';

/** Loads a list once; returns [rows, reload]. */
const useList = (path) => {
  const [rows, setRows] = useState(null);
  const load = () => api(path).then(setRows).catch(fail);
  useEffect(() => { load(); }, [path]);
  return [rows, load];
};

export function TermsTab({ data, act }) {
  const [text, setText] = useState(data.settings.termsText || '');
  return (
    <form className="card form form--wide" onSubmit={(e) => { e.preventDefault(); if (confirm('Publish a new version? Every faculty must accept it again.')) act('/admin/settings/terms', 'PUT', { text }, 'Terms published'); }}>
      <h3>Faculty Terms & Conditions (version {data.settings.termsVersion || 0})</h3>
      <TextArea label="Text" required minLength={10} maxLength={20000} rows={14} value={text} onChange={setText} />
      <button className="btn">Publish</button>
    </form>
  );
}

export function TeamsTab() {
  const [teams] = useList('/admin/event-teams');
  const [events] = useList('/events');
  if (!teams) return <p className="muted">Loading…</p>;
  if (!teams.length) return <p className="muted">No event teams yet.</p>;
  return (
    <div className="grid">
      {teams.map((t) => (
        <article className="card" key={t._id}>
          <span className="tag">{t.teamId}</span>
          <h3>{t.teamName}</h3>
          <p>{events?.find((e) => e._id === t.eventId)?.name} · {t.memberCount}/{t.maxSize}</p>
          <p>Created by: <b>{t.createdBy}</b></p>
          <p>{t.members.map((m) => `${m.name} (${m.department})`).join(', ')}</p>
        </article>
      ))}
    </div>
  );
}

export function DeletedTab() {
  const [rows] = useList('/admin/deleted-students');

  if (!rows) return <p className="muted">Loading…</p>;
  if (!rows.length) return <p className="muted">Nothing deleted.</p>;
  return (
    <div className="grid">
      {rows.map((r) => (
        <article className="card" key={r._id}>
          <h3>{r.name}</h3>
          <p>ERP {r.erp} · {r.department}</p>
          <p>{r.eventName || r.registrations?.map((x) => x.eventName).join(', ')}</p>
          <p className="small">By {r.deletedByRole} · {new Date(r.createdAt).toLocaleString()}</p>
        </article>
      ))}
    </div>
  );
}

export function NoticesTab({ act }) {
  const [feed, load] = useList('/public/notifications');
  const [form, setForm] = useState({ title: '', body: '' });
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));
  const publish = async (e) => {
    e.preventDefault();
    if (await act('/admin/notifications', 'POST', form, 'Announcement sent')) { setForm({ title: '', body: '' }); load(); }
  };

  return (
    <>
      <form className="card form form--wide" onSubmit={publish}>
        <h3>New announcement</h3>
        <TextField label="Title" required maxLength={120} value={form.title} onChange={set('title')} />
        <TextArea label="Message" required maxLength={600} rows={4} value={form.body} onChange={set('body')} />
        <button className="btn">Publish</button>
      </form>
      <div className="grid">
        {feed?.items.map((n) => (
          <article className="card" key={n._id}>
            <h3>{n.title}</h3>
            <p>{n.body}</p>
            <button className="btn-mini btn-mini--danger" onClick={async () => { if (await act(`/admin/notifications/${n._id}`, 'DELETE')) load(); }}>Delete</button>
          </article>
        ))}
      </div>
    </>
  );
}
