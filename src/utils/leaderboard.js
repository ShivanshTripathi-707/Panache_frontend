/** utils/leaderboard.js : ordering helpers for the leaderboard panel. */

export const VIEWS = [
  { key: 'overall', label: 'Overall' },
  { key: 'd1', label: 'Day 1' },
  { key: 'd2', label: 'Day 2' },
  { key: 'd3', label: 'Day 3' },
];

/** The marks that a view is ranked by. */
export const scoreFor = (entry, view) => (view === 'overall' ? entry.total : entry.days[Number(view[1]) - 1]);

/** Ranked entries first, then not-yet-scored, then eliminated. */
export const orderForView = (entries, view) => {
  const bucket = (e) => (e.eliminated ? 2 : e.ranks[view] ? 0 : 1);
  return [...entries].sort(
    (a, b) => bucket(a) - bucket(b) || (a.ranks[view] ?? 0) - (b.ranks[view] ?? 0) || a.name.localeCompare(b.name),
  );
};
