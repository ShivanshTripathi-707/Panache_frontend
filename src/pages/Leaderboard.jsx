/** PUBLIC leaderboard: overall + day 1/2/3 rankings. Shows ranks and names only, never marks. */
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { api } from '../services/api.js';
import { VIEWS } from '../utils/leaderboard.js';
import Tabs from '../components/ui/Tabs.jsx';
import Alert from '../components/ui/Alert.jsx';

export default function Leaderboard() {
  const [data, setData] = useState();
  const [error, setError] = useState();
  const [view, setView] = useState('overall');

  useEffect(() => {
    const load = () => api('/public/leaderboard').then((d) => { setData(d); setError(); }).catch(setError);
    load();
    const timer = setInterval(load, 60000);   // refresh every minute (served from a 10s server cache)
    return () => clearInterval(timer);
  }, []);

  if (!data) {
    return error
      ? <section className="page page--center"><Alert title={error.message}>Please try again in a moment.</Alert></section>
      : <div className="page">Loading…</div>;
  }

  if (!data.visible) {
    return (
      <section className="hero hero--short">
        <h1 className="hero__title hero__title--sm">Leaderboard</h1>
        <p className="hero__lead">Coming soon</p>
      </section>
    );
  }

  const rows = data.views[view];
  return (
    <section className="page">
      <h1>Leaderboard</h1>
      <p className="muted">A name followed by a number is a combined group; the number is how many departments it has.</p>

      <Tabs tabs={VIEWS} active={view} onChange={setView}>
        {!rows.length && <p className="muted">Rankings will appear here soon.</p>}
        <ol className="rank-list">
          {rows.map((row, i) => (
            <motion.li
              key={row.name}
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 12) * 0.03 }}
              className={`rank-row ${row.rank && row.rank <= 3 ? `rank-row--top rank-row--r${row.rank}` : ''} ${row.eliminated ? 'rank-row--out' : ''}`}
            >
              <span className="rank-badge">{row.rank ?? '–'}</span>
              <span className="rank-row__name">{row.name}</span>
              {row.eliminated && <span className="tag tag--bad rank-row__meta">Eliminated</span>}
            </motion.li>
          ))}
        </ol>
      </Tabs>
    </section>
  );
}
