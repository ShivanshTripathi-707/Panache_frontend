import { useEffect, useMemo, useState } from 'react';
import { api } from '../services/api.js';
import Alert from '../components/ui/Alert.jsx';
import './PagesStyles/Pages.css';

const CATEGORY_PALETTE = [
  { accent: '#38bdf8', glow: 'rgba(56, 189, 248, 0.24)', badgeBg: 'rgba(56, 189, 248, 0.14)' },
  { accent: '#f59e0b', glow: 'rgba(245, 158, 11, 0.24)', badgeBg: 'rgba(245, 158, 11, 0.14)' },
  { accent: '#f472b6', glow: 'rgba(244, 114, 182, 0.24)', badgeBg: 'rgba(244, 114, 182, 0.14)' },
  { accent: '#34d399', glow: 'rgba(52, 211, 153, 0.24)', badgeBg: 'rgba(52, 211, 153, 0.14)' },
  { accent: '#a78bfa', glow: 'rgba(167, 139, 250, 0.24)', badgeBg: 'rgba(167, 139, 250, 0.14)' },
];

function getCategoryTheme(categoryName, index) {
  const key = (categoryName || '').toLowerCase();
  if (key.includes('tech')) return CATEGORY_PALETTE[0];
  if (key.includes('decor')) return CATEGORY_PALETTE[2];
  if (key.includes('volun')) return CATEGORY_PALETTE[3];
  if (key.includes('coord') || key.includes('lead')) return CATEGORY_PALETTE[1];
  return CATEGORY_PALETTE[index % CATEGORY_PALETTE.length];
}

function getInitials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}

function sortWithPositionsFirst(members = []) {
  return members
    .map((member, originalIdx) => ({ member, originalIdx }))
    .sort((a, b) => {
      const aHasPos = Boolean(a.member?.position && String(a.member.position).trim());
      const bHasPos = Boolean(b.member?.position && String(b.member.position).trim());
      if (aHasPos !== bHasPos) return aHasPos ? -1 : 1;
      return a.originalIdx - b.originalIdx;
    })
    .map(({ member }) => member);
}

/** Public team page: name, phone and category of every team member in a full-width linked chain layout. */
export default function Team() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState();
  const [activeCategory, setActiveCategory] = useState('ALL');

  useEffect(() => {
    api('/public/team')
      .then((data) => setRows(Array.isArray(data) ? data : []))
      .catch(setError);
  }, []);

  const groupedCategories = useMemo(() => {
    if (!Array.isArray(rows)) return [];
    const map = rows.reduce((groups, m) => {
      const cat = m.teamCategory || 'General';
      (groups[cat] ||= []).push(m);
      return groups;
    }, {});

    return Object.entries(map).map(([cat, members]) => [
      cat,
      sortWithPositionsFirst(members),
    ]);
  }, [rows]);

  if (error) {
    return (
      <section className="page team-page">
        <Alert title={error.message} />
      </section>
    );
  }

  if (!rows) {
    return <div className="page team-page team-page__loading">Loading…</div>;
  }

  const visibleGroups =
    activeCategory === 'ALL'
      ? groupedCategories
      : groupedCategories.filter(([cat]) => cat === activeCategory);

  return (
    <section className="page team-page">
      <header className="team-page__header">
        <p className="team-page__eyebrow">Panache Crew Network</p>
        <h1 className="team-page__title">Our Team</h1>
        <p className="team-page__subtitle">
          Connected across {groupedCategories.length}{' '}
          {groupedCategories.length === 1 ? 'category' : 'categories'} ·{' '}
          {rows.length} {rows.length === 1 ? 'member' : 'members'}
        </p>

        {groupedCategories.length > 1 && (
          <div className="team-filters" role="tablist" aria-label="Team categories">
            <button
              type="button"
              role="tab"
              aria-selected={activeCategory === 'ALL'}
              className={`team-filter-chip ${activeCategory === 'ALL' ? 'is-active' : ''}`}
              onClick={() => setActiveCategory('ALL')}
            >
              All ({rows.length})
            </button>

            {groupedCategories.map(([category, members], idx) => {
              const theme = getCategoryTheme(category, idx);
              const isSelected = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`team-filter-chip ${isSelected ? 'is-active' : ''}`}
                  style={{ '--cat-accent': theme.accent, '--cat-badge-bg': theme.badgeBg }}
                  onClick={() => setActiveCategory(category)}
                >
                  <span className="team-filter-dot" aria-hidden="true" />
                  {category} ({members.length})
                </button>
              );
            })}
          </div>
        )}
      </header>

      {!rows.length && (
        <p className="muted team-page__empty">
          Team members will appear here once added.
        </p>
      )}

      <div className="team-chains">
        {visibleGroups.map(([category, members], groupIdx) => {
          const theme = getCategoryTheme(category, groupIdx);
          const groupStyle = {
            '--cat-accent': theme.accent,
            '--cat-glow': theme.glow,
            '--cat-badge-bg': theme.badgeBg,
          };

          return (
            <div
              key={`${activeCategory}-${category}`}
              className="team-chain-group"
              style={groupStyle}
            >
              <div className="team-chain-group__head">
                <span className="team-chain-node-anchor" aria-hidden="true" />
                <h2 className="team-chain-group__title">{category}</h2>
                <span className="team-chain-group__count">{members.length}</span>
              </div>

              <ol className="team-chain-track">
                {members.map((m, idx) => {
                  const isLast = idx === members.length - 1;
                  const delayMs = Math.min(idx * 90, 900);
                  const hasPosition = Boolean(m.position && String(m.position).trim());

                  return (
                    <li
                      key={m.phone || `${m.name}-${idx}`}
                      className={`team-chain-item ${hasPosition ? 'has-position' : ''}`}
                      style={{ '--chain-delay': `${delayMs}ms` }}
                    >
                      <article
                        className={`team-node-card ${hasPosition ? 'is-lead' : ''}`}
                      >
                        <div className="team-node-card__top">
                          <div className="team-node-avatar" aria-hidden="true">
                            {getInitials(m.name)}
                          </div>
                          <span className="team-node-index">
                            #{String(idx + 1).padStart(2, '0')}
                          </span>
                        </div>

                        <h3 className="team-node-name">{m.name}</h3>
                        {hasPosition && (
                          <span className="team-node-role">{m.position}</span>
                        )}
                        {m.phone && (
                          <a className="team-node-phone" href={`tel:${m.phone}`}>
                            {m.phone}
                          </a>
                        )}
                      </article>

                      {!isLast && (
                        <div className="team-chain-link" aria-hidden="true">
                          <svg
                            viewBox="0 0 80 24"
                            preserveAspectRatio="none"
                            className="team-chain-svg"
                          >
                            <line
                              x1="2"
                              y1="12"
                              x2="78"
                              y2="12"
                              className="team-chain-line-base"
                            />
                            <line
                              x1="2"
                              y1="12"
                              x2="78"
                              y2="12"
                              className="team-chain-line-pulse"
                            />
                          </svg>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ol>
            </div>
          );
        })}
      </div>
    </section>
  );
}