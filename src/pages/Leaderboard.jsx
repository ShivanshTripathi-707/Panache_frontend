/** PUBLIC leaderboard: overall + day 1/2/3 rankings. Shows ranks and names only, never marks. */
import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { api } from '../services/api.js';
import { VIEWS } from '../utils/leaderboard.js';
import Tabs from '../components/ui/Tabs.jsx';
import Alert from '../components/ui/Alert.jsx';
import crackersAudio from '../assets/audio/crackers.mp3';
import './PagesStyles/Leaderboard.css';

const DIWALI_COLORS = ['#ffb703', '#fb8500', '#ff006e', '#ffd166', '#ff5400', '#38bdf8'];
const SKYSHOTS = [
  { left: '14%', top: '18%', color: '#ffd166', delay: '0s' },
  { left: '84%', top: '20%', color: '#ff5400', delay: '0.65s' },
  { left: '26%', top: '58%', color: '#38bdf8', delay: '1.25s' },
  { left: '74%', top: '54%', color: '#ff006e', delay: '1.85s' },
  { left: '50%', top: '14%', color: '#fff3b0', delay: '2.4s' },
];

export default function Leaderboard() {
  const [data, setData] = useState();
  const [error, setError] = useState();
  const [view, setView] = useState('overall');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [burstKey, setBurstKey] = useState(0);

  const audioRef = useRef(null);

  useEffect(() => {
    const audio = new Audio(crackersAudio);
    audio.preload = 'auto';
    audio.volume = 0.65;
    audioRef.current = audio;

    return () => {
      audio.pause();
      audioRef.current = null;
    };
  }, []);

  const playCrackersSound = () => {
    if (!soundEnabled || !audioRef.current) return;
    try {
      audioRef.current.currentTime = 0;
      const playPromise = audioRef.current.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {});
      }
    } catch {
      // Ignore autoplay restrictions before user gesture
    }
  };

  useEffect(() => {
    const load = () =>
      api('/public/leaderboard')
        .then((d) => {
          setData(d);
          setError();
        })
        .catch(setError);
    load();
    const timer = setInterval(load, 60000); // refresh every minute (served from a 10s server cache)
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!data?.visible || view !== 'overall') return;
    setBurstKey((k) => k + 1);
    playCrackersSound();
  }, [data?.visible, view, soundEnabled]);

  if (!data) {
    return (
      <div className="lb-page">
        <div className="lb-shell lb-shell--center">
          {error ? (
            <div className="lb-glass-card">
              <Alert title={error.message}>Please try again in a moment.</Alert>
            </div>
          ) : (
            <div className="lb-loading">
              <span className="lb-spinner" />
              <p>Loading Leaderboard…</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (!data.visible) {
    return (
      <div className="lb-page">
        <div className="lb-shell lb-shell--center">
          <motion.section
            className="lb-coming-soon"
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="lb-brand-tag">PANACHE</div>
            <h1 className="lb-coming-soon__title">
              <span className="lb-sparkle" aria-hidden="true">✦</span>
              Coming Soon
              <span className="lb-sparkle" aria-hidden="true">✦</span>
            </h1>
            <p className="lb-coming-soon__text">
              The Leaderboard is in the making.
              <br />
              Stay tuned for the final reveal!
            </p>
          </motion.section>
        </div>
      </div>
    );
  }

  const rows = data.views[view] || [];
  const isOverall = view === 'overall';

  const topThree = isOverall
    ? [1, 2, 3].map((r) => rows.find((item) => item.rank === r)).filter(Boolean)
    : [];
  const restRows = isOverall
    ? rows.filter((item) => !(item.rank && item.rank <= 3))
    : rows;

  const activeLabel = VIEWS.find((v) => v.key === view)?.label || view;

  return (
    <div className="lb-page">
      <section className="lb-shell">
        <header className="lb-header">
          <div className="lb-brand">
            <span className="lb-brand__title">PANACHE</span>
            <span className="lb-brand__sub">Leaderboard</span>
          </div>
          <h1 className="lb-heading">
            {isOverall ? 'Overall Leaderboard' : `${activeLabel} Standings`}
          </h1>

          {isOverall && (
            <div className="lb-audio-controls">
              {/* <button
                type="button"
                className="lb-audio-btn"
                onClick={() => {
                  setBurstKey((k) => k + 1);
                  playCrackersSound();
                }}
              >
                🎆 Replay Skyshots
              </button>
              <button
                type="button"
                className={`lb-audio-btn ${!soundEnabled ? 'is-muted' : ''}`}
                onClick={() => setSoundEnabled((prev) => !prev)}
                aria-pressed={!soundEnabled}
              >
                {soundEnabled ? '🔊 Sound On' : '🔇 Sound Off'}
              </button> */}
            </div>
          )}
        </header>

        <div className="lb-tabs-wrap">
          <Tabs tabs={VIEWS} active={view} onChange={setView}>
            {!rows.length ? (
              <div className="lb-empty">
                <p>Rankings will appear here soon.</p>
              </div>
            ) : isOverall ? (
              <div key={`overall-${burstKey}`} className="lb-overall-stage">
                {/* Cycle-Race Medal Podium with Darkened panache_bg.jpeg + Skyshots/Crackers */}
                {topThree.length > 0 && (
                  <div className="lb-podium-arena">
                    <div className="lb-skyshots-layer" aria-hidden="true">
                      {SKYSHOTS.map((shot, idx) => (
                        <span
                          key={idx}
                          className="lb-skyshot"
                          style={{
                            left: shot.left,
                            top: shot.top,
                            '--shot-color': shot.color,
                            '--shot-delay': shot.delay,
                          }}
                        />
                      ))}
                      {Array.from({ length: 18 }).map((_, idx) => (
                        <span
                          key={`cracker-${idx}`}
                          className="lb-cracker-spark"
                          style={{
                            '--cx': `${((idx * 19 + 7) % 92) + 4}%`,
                            '--cy': `${((idx * 23 + 11) % 72) + 12}%`,
                            '--cd': `${(idx % 6) * 0.38}s`,
                            '--cc': DIWALI_COLORS[idx % DIWALI_COLORS.length],
                          }}
                        />
                      ))}
                    </div>

                    <div className="lb-podium-grid">
                      {topThree.map((row) => {
                        const medal = row.rank === 1 ? '🥇' : row.rank === 2 ? '🥈' : '🥉';
                        const slotClass =
                          row.rank === 1
                            ? 'lb-podium-slot--1'
                            : row.rank === 2
                              ? 'lb-podium-slot--2'
                              : 'lb-podium-slot--3';

                        return (
                          <motion.div
                            key={`podium-${row.name}`}
                            className={`lb-podium-box ${slotClass} ${row.eliminated ? 'lb-row--out' : ''}`}
                            initial={{ opacity: 0, y: -55, scale: 0.92 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            transition={{
                              delay: row.rank === 1 ? 0.15 : row.rank === 2 ? 0.35 : 0.48,
                              type: 'spring',
                              stiffness: 165,
                              damping: 16,
                            }}
                          >
                            <div className="lb-podium-box__top">
                              <span className="lb-podium-rank">#{row.rank}</span>
                              <span className="lb-podium-medal" aria-hidden="true">{medal}</span>
                            </div>
                            <div className="lb-podium-box__name" title={row.name}>
                              {row.name}
                            </div>
                            {row.eliminated && (
                              <span className="lb-tag-out">Eliminated</span>
                            )}
                          </motion.div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Remaining Teams Connected by Diwali Lights, Falling Top-to-Bottom */}
                {restRows.length > 0 && (
                  <div className="lb-diwali-section">
                    <div className="lb-diwali-wire" aria-hidden="true">
                      {Array.from({ length: 18 }).map((_, i) => (
                        <span
                          key={i}
                          className="lb-bulb"
                          style={{
                            '--bulb-color': DIWALI_COLORS[i % DIWALI_COLORS.length],
                            '--bulb-delay': `${(i % 5) * 0.22}s`,
                          }}
                        />
                      ))}
                    </div>

                    <ol className="lb-diwali-list">
                      {restRows.map((row, i) => (
                        <motion.li
                          key={`rest-${row.name}`}
                          className={`lb-diwali-row ${row.eliminated ? 'lb-row--out' : ''}`}
                          initial={{ opacity: 0, y: -48, scale: 0.97 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          transition={{
                            delay: 0.55 + Math.min(i, 16) * 0.08,
                            type: 'spring',
                            stiffness: 150,
                            damping: 18,
                          }}
                        >
                          <span
                            className="lb-diwali-node"
                            style={{ '--bulb-color': DIWALI_COLORS[i % DIWALI_COLORS.length] }}
                          />
                          <span className="lb-rank-badge">{row.rank ?? '–'}</span>
                          <span className="lb-team-name">{row.name}</span>
                          {row.eliminated && (
                            <span className="lb-tag-out">Eliminated</span>
                          )}
                        </motion.li>
                      ))}
                    </ol>
                  </div>
                )}
              </div>
            ) : (
              /* Day-Wise: Top-to-bottom falling list connected by dotted lines (skipping eliminated teams) */
              <ol key={`day-${view}`} className="lb-dotted-list">
                {rows.map((row, i) => {
                  const isTop3 = row.rank && row.rank <= 3;
                  const topClass = isTop3 ? `lb-row--r${row.rank}` : '';
                  const nextRow = rows[i + 1];
                  const connectToNext = Boolean(nextRow && !row.eliminated && !nextRow.eliminated);

                  return (
                    <motion.li
                      key={`${view}-${row.name}`}
                      className={`lb-dotted-item ${connectToNext ? 'has-connector' : ''} ${row.eliminated ? 'is-eliminated' : ''}`}
                      initial={{ opacity: 0, y: -56, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{
                        delay: Math.min(i, 16) * 0.075,
                        type: 'spring',
                        stiffness: 165,
                        damping: 18,
                      }}
                    >
                      <div className={`lb-dotted-row ${topClass} ${row.eliminated ? 'lb-row--out' : ''}`}>
                        <span className="lb-rank-badge">{row.rank ?? '–'}</span>
                        <span className="lb-team-name">{row.name}</span>
                        {row.eliminated && (
                          <span className="lb-tag-out">Eliminated</span>
                        )}
                        {isTop3 && !row.eliminated && (
                          <span className="lb-crown" aria-hidden="true">
                            {row.rank === 1 ? '🥇' : row.rank === 2 ? '🥈' : '🥉'}
                          </span>
                        )}
                      </div>
                    </motion.li>
                  );
                })}
              </ol>
            )}
          </Tabs>
        </div>
      </section>
    </div>
  );
}