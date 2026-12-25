import { useEffect, useState } from 'react';
import { api } from '../services/api.js';
import Alert from '../components/ui/Alert.jsx';

/** Public team page: name, phone and category of every team member. */
export default function Team() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    api('/public/team')
      .then((data) => {
        if (cancelled) return;
        const list = Array.isArray(data)
          ? data
          : Array.isArray(data?.rows)
            ? data.rows
            : Array.isArray(data?.data)
              ? data.data
              : Array.isArray(data?.team)
                ? data.team
                : null;
        if (!list) {
          setError(new Error('Unexpected team response format.'));
          setRows([]);
          return;
        }
        setRows(list);
      })
      .catch((err) => {
        if (!cancelled) setError(err);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (error) return <section className="page"><Alert title={error.message || 'Failed to load team'} /></section>;
  if (rows === null) return <div className="page">Loading…</div>;

  const safeRows = Array.isArray(rows) ? rows : [];
  const byCategory = safeRows.reduce((groups, m) => {
    const key = m?.teamCategory || 'General';
    (groups[key] ||= []).push(m);
    return groups;
  }, {});

  return (
    <section className="page">
      <h1>Our team</h1>
      {!safeRows.length && <p className="muted">Team members will appear here once added.</p>}
      {Object.entries(byCategory).map(([category, members]) => (
        <div key={category}>
          <h2>{category}</h2>
          <div className="grid">
            {members.map((m, idx) => (
              <article className="card" key={m._id || m.id || `${m.phone}-${m.name}-${idx}`}>
                <h3>{m.name}</h3>
                {m.position && <p>{m.position}</p>}
                {m.phone && <a href={`tel:${m.phone}`}>{m.phone}</a>}
              </article>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}