/** Public feed: announcements and schedule alerts. No login needed. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { api } from '../services/api.js';
import { fail } from '../utils/toast.js';
import AlertsButton from '../components/ui/AlertsButton.jsx';
import notificationAudio from '../assets/audio/notification.mp3';
import './PagesStyles/Notifications.css';

export default function Notifications() {
  const [items, setItems] = useState(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const audioRef = useRef(null);

  useEffect(() => {
    const audio = new Audio(notificationAudio);
    audio.preload = 'auto';
    audio.volume = 0.65;
    audioRef.current = audio;

    if (soundEnabled) {
      audio.play().catch(() => {
        // Browsers may block autoplay until a user gesture occurs
      });
    }

    return () => {
      audio.pause();
      audioRef.current = null;
    };
  }, []);

  const replaySound = () => {
    if (!audioRef.current) return;
    try {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => {});
    } catch {
      // Ignore playback errors
    }
  };

  useEffect(() => {
    api('/public/notifications')
      .then((d) => setItems(Array.isArray(d?.items) ? d.items : []))
      .catch(fail);
  }, []);

  const sortedItems = useMemo(() => {
    if (!Array.isArray(items)) return [];
    return [...items].sort((a, b) => {
      const timeA = a?.sentAt ? new Date(a.sentAt).getTime() : 0;
      const timeB = b?.sentAt ? new Date(b.sentAt).getTime() : 0;
      return timeB - timeA;
    });
  }, [items]);

  return (
    <section className="notif-page">
      <div className="notif-inner">
        <header className="notif-header">
          <div className="notif-title-group">
            <span className="notif-eyebrow">PANACHE FEED</span>
            <h1 className="notif-title">Notifications</h1>
          </div>

          <div className="notif-actions">
            <button
              type="button"
              className="notif-sound-btn"
              onClick={() => {
                if (!soundEnabled) {
                  setSoundEnabled(true);
                  setTimeout(replaySound, 0);
                } else {
                  replaySound();
                }
              }}
              title="Replay notification chime"
            >
              {soundEnabled ? '🔔 Chime' : '🔕 Muted'}
            </button>
            <AlertsButton />
          </div>
        </header>

        {!items && (
          <div className="notif-stack" aria-busy="true">
            {[0, 1, 2].map((idx) => (
              <div className="notif-banner notif-banner--skeleton" key={idx} />
            ))}
          </div>
        )}

        {items && !sortedItems.length && (
          <div className="notif-empty">
            <p className="notif-empty__title">No Notifications</p>
            <p className="notif-empty__sub">Nothing yet.</p>
          </div>
        )}

        {sortedItems.length > 0 && (
          <div className="notif-stack" role="feed" aria-label="Notifications">
            {sortedItems.map((n, index) => (
              <motion.article
                key={n._id}
                className="notif-banner"
                initial={{ opacity: 0, y: -22, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{
                  delay: Math.min(index, 12) * 0.06,
                  type: 'spring',
                  stiffness: 260,
                  damping: 24,
                  mass: 0.85,
                }}
              >
                <div className="notif-banner__top">
                  <div className="notif-app-badge">
                    <span className="notif-app-dot" aria-hidden="true" />
                    <span className="notif-audience">{n.audience}</span>
                  </div>
                  <time className="notif-time" dateTime={n.sentAt}>
                    {new Date(n.sentAt).toLocaleString()}
                  </time>
                </div>

                <h2 className="notif-banner__title">{n.title}</h2>
                <p className="notif-banner__body">{n.body}</p>
              </motion.article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}