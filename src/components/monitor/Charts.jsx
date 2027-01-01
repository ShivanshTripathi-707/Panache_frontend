/** Small animated horizontal bar charts (no chart library). */
import { motion, useReducedMotion } from 'framer-motion';

/** series: [{ key, label, className }], rows: [{ id, name, ...values }]. Several series are stacked. */
export default function BarChart({ title, rows, series, empty, highlight = false }) {
  const still = useReducedMotion();
  const totalOf = (r) => series.reduce((a, s) => a + r[s.key], 0);
  const sorted = [...rows].sort((a, b) => totalOf(b) - totalOf(a) || a.name.localeCompare(b.name));
  const max = Math.max(1, ...sorted.map(totalOf));
  const top = sorted.length ? totalOf(sorted[0]) : 0;

  return (
    <section className="card chart">
      <h3>{title}</h3>
      {series.length > 1 && (
        <div className="legend">{series.map((s) => <span key={s.key}><i className={s.className} />{s.label}</span>)}</div>
      )}
      {!top && <p className="muted">{empty}</p>}
      {!!top && sorted.map((r) => (
        <div className="bar-row" key={r.id} title={series.map((s) => `${s.label}: ${r[s.key]}`).join(', ')}>
          <span className="bar-row__name">{r.name}</span>
          <span className="bar-track">
            {series.map((s) => (
              <motion.span key={s.key}
                className={`bar ${highlight && totalOf(r) === top ? 'bar--top' : s.className || ''}`}
                initial={still ? false : { width: 0 }} animate={{ width: `${(r[s.key] / max) * 100}%` }} transition={{ duration: still ? 0 : 0.5 }} />
            ))}
          </span>
          <b>{totalOf(r)}</b>
        </div>
      ))}
    </section>
  );
}
