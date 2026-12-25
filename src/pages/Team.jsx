import { useEffect, useState } from 'react';
import { api } from '../services/api.js';
import Alert from '../components/ui/Alert.jsx';

/** Public team page: name, phone and category of every team member. */
export default function Team() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState();

  useEffect(() => { api('/public/team').then(setRows).catch(setError); }, []);

  if (error) return <section className="page"><Alert title={error.message} /></section>;
  if (!rows) return <div className="page">Loading…</div>;

  const byCategory = rows.reduce((groups, m) => ((groups[m.teamCategory] ||= []).push(m), groups), {});

  return (
    <section className="page">
      <h1>Our team</h1>
      {!rows.length && <p className="muted">Team members will appear here once added.</p>}
      {Object.entries(byCategory).map(([category, members]) => (
        <div key={category}>
          <h2>{category}</h2>
          <div className="grid">
            {members.map((m) => (
              <article className="card" key={m.phone}>
                <h3>{m.name}</h3>
                {m.position && <p>{m.position}</p>}
                <a href={`tel:${m.phone}`}>{m.phone}</a>
              </article>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}
