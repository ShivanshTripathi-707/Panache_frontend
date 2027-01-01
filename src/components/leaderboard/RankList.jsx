/** The ranking of one view (overall / day 1 / 2 / 3). Click an entry to edit its marks. */
import { orderForView, scoreFor } from '../../utils/leaderboard.js';

export default function RankList({ entries, view, selectedKey, onSelect }) {
  if (!entries.length) return <p className="muted">Nothing matches your search.</p>;

  return (
    <div className="grid">
      {orderForView(entries, view).map((e) => {
        const marks = scoreFor(e, view);
        return (
          <button key={e.key} className={`card pick-card ${selectedKey === e.key ? 'is-selected' : ''}`} onClick={() => onSelect(e.key)}>
            <span className="rank-badge">{e.eliminated ? '✕' : e.ranks[view] ?? '–'}</span>
            <span className="pick-card__body">
              <b>{e.name}</b>
              <span className="muted small">Marks: {marks ?? 'not entered'}{e.eliminated && ' · Eliminated'}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
