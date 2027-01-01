/** Public feed: announcements and schedule alerts. No login needed. */
import { useEffect, useState } from 'react';
import { api } from '../services/api.js';
import { fail } from '../utils/toast.js';
import AlertsButton from '../components/ui/AlertsButton.jsx';

export default function Notifications() {
  const [items, setItems] = useState(null);
  useEffect(() => { api('/public/notifications').then((d) => setItems(d.items)).catch(fail); }, []);

  return (
    <section className="page">
      <div className="row"><h1>Notifications</h1><AlertsButton /></div>
      {!items && <p className="muted">Loading…</p>}
      {items && !items.length && <p className="muted">Nothing yet.</p>}
      <div className="grid">
        {items?.map((n) => (
          <article className="card" key={n._id}>
            <span className="tag">{n.audience}</span>
            <h3>{n.title}</h3>
            <p>{n.body}</p>
            <p className="small">{new Date(n.sentAt).toLocaleString()}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
