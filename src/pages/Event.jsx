import { useState, useEffect, useRef, useCallback } from 'react';
import './PagesStyles/Pages.css';

import img1 from '../assets/img1.jpeg';
import img2 from '../assets/img2.jpeg';
import img3 from '../assets/img3.jpeg';
import img4 from '../assets/img4.jpeg';
import img5 from '../assets/img5.jpeg';
import img6 from '../assets/img6.jpeg';
import img7 from '../assets/img7.jpeg';
import img8 from '../assets/img8.jpeg';
import img9 from '../assets/img9.jpeg';
import img10 from '../assets/img10.jpeg';
import img11 from '../assets/img11.jpeg';
import img12 from '../assets/img12.jpeg';
import img13 from '../assets/img13.jpeg';
import img14 from '../assets/img14.jpeg';
import img15 from '../assets/img15.jpeg';
import img16 from '../assets/img16.jpeg';
import img17 from '../assets/img17.jpeg';
import img18 from '../assets/img18.jpeg';
import img19 from '../assets/img19.jpeg';

const EVENTS = [
  {
    id: 1,
    tag: 'DAY 01',
    title: 'Event Title 01',
    description:
      'Replace this placeholder with the official event description, highlights, and key rules for this showcase.',
    image: img1,
  },
  {
    id: 2,
    tag: 'DAY 01',
    title: 'Event Title 02',
    description:
      'Replace this placeholder with the official event description, highlights, and key rules for this showcase.',
    image: img2,
  },
  {
    id: 3,
    tag: 'DAY 01',
    title: 'Event Title 03',
    description:
      'Replace this placeholder with the official event description, highlights, and key rules for this showcase.',
    image: img3,
  },
  {
    id: 4,
    tag: 'DAY 01',
    title: 'Event Title 04',
    description:
      'Replace this placeholder with the official event description, highlights, and key rules for this showcase.',
    image: img4,
  },
  {
    id: 5,
    tag: 'DAY 01',
    title: 'Event Title 05',
    description:
      'Replace this placeholder with the official event description, highlights, and key rules for this showcase.',
    image: img5,
  },
  {
    id: 6,
    tag: 'DAY 02',
    title: 'Event Title 06',
    description:
      'Replace this placeholder with the official event description, highlights, and key rules for this showcase.',
    image: img6,
  },
  {
    id: 7,
    tag: 'DAY 02',
    title: 'Event Title 07',
    description:
      'Replace this placeholder with the official event description, highlights, and key rules for this showcase.',
    image: img7,
  },
  {
    id: 8,
    tag: 'DAY 02',
    title: 'Event Title 08',
    description:
      'Replace this placeholder with the official event description, highlights, and key rules for this showcase.',
    image: img8,
  },
  {
    id: 9,
    tag: 'DAY 02',
    title: 'Event Title 09',
    description:
      'Replace this placeholder with the official event description, highlights, and key rules for this showcase.',
    image: img9,
  },
  {
    id: 10,
    tag: 'DAY 02',
    title: 'Event Title 10',
    description:
      'Replace this placeholder with the official event description, highlights, and key rules for this showcase.',
    image: img10,
  },
  {
    id: 11,
    tag: 'DAY 03',
    title: 'Event Title 11',
    description:
      'Replace this placeholder with the official event description, highlights, and key rules for this showcase.',
    image: img11,
  },
  {
    id: 12,
    tag: 'DAY 03',
    title: 'Event Title 12',
    description:
      'Replace this placeholder with the official event description, highlights, and key rules for this showcase.',
    image: img12,
  },
  {
    id: 13,
    tag: 'DAY 03',
    title: 'Event Title 13',
    description:
      'Replace this placeholder with the official event description, highlights, and key rules for this showcase.',
    image: img13,
  },
  {
    id: 14,
    tag: 'DAY 03',
    title: 'Event Title 14',
    description:
      'Replace this placeholder with the official event description, highlights, and key rules for this showcase.',
    image: img14,
  },
  {
    id: 15,
    tag: 'DAY 03',
    title: 'Event Title 15',
    description:
      'Replace this placeholder with the official event description, highlights, and key rules for this showcase.',
    image: img15,
  },
  {
    id: 16,
    tag: 'GRAND FINALE',
    title: 'Event Title 16',
    description:
      'Replace this placeholder with the official event description, highlights, and key rules for this showcase.',
    image: img16,
  },
  {
    id: 17,
    tag: 'GRAND FINALE',
    title: 'Event Title 17',
    description:
      'Replace this placeholder with the official event description, highlights, and key rules for this showcase.',
    image: img17,
  },
  {
    id: 18,
    tag: 'GRAND FINALE',
    title: 'Event Title 18',
    description:
      'Replace this placeholder with the official event description, highlights, and key rules for this showcase.',
    image: img18,
  },
  {
    id: 19,
    tag: 'GRAND FINALE',
    title: 'Event Title 19',
    description:
      'Replace this placeholder with the official event description, highlights, and key rules for this showcase.',
    image: img19,
  },
];

const SCROLL_LOCK_MS = 680;
const TOTAL = EVENTS.length;

export default function Event() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState('next'); // 'next' | 'prev'
  const [pointerParallax, setPointerParallax] = useState({ x: 0, y: 0 });
  const isLocked = useRef(false);
  const touchStartY = useRef(0);
  const containerRef = useRef(null);

  const stepSlide = useCallback((dir) => {
    if (isLocked.current) return;
    isLocked.current = true;
    setDirection(dir);

    setActiveIndex((prev) => {
      if (dir === 'next') return (prev + 1) % TOTAL;
      return (prev - 1 + TOTAL) % TOTAL;
    });

    window.setTimeout(() => {
      isLocked.current = false;
    }, SCROLL_LOCK_MS);
  }, []);

  // Lock page scroll while on Event page
  useEffect(() => {
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;

    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
    };
  }, []);

  // Mouse wheel + Keyboard navigation
  useEffect(() => {
    const handleWheel = (e) => {
      e.preventDefault();
      if (Math.abs(e.deltaY) < 12) return;
      stepSlide(e.deltaY > 0 ? 'next' : 'prev');
    };

    const handleKeyDown = (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        e.preventDefault();
        stepSlide('next');
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault();
        stepSlide('prev');
      }
    };

    const el = containerRef.current;
    if (el) {
      el.addEventListener('wheel', handleWheel, { passive: false });
    }
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      if (el) el.removeEventListener('wheel', handleWheel);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [stepSlide]);

  // Subtle desktop pointer parallax
  const handleMouseMove = (e) => {
    if (window.innerWidth <= 900) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2; // -1..1
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2; // -1..1
    setPointerParallax({ x: nx, y: ny });
  };

  const handleMouseLeave = () => {
    setPointerParallax({ x: 0, y: 0 });
  };

  // Mobile touch swipe navigation
  const handleTouchStart = (e) => {
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e) => {
    const deltaY = touchStartY.current - e.changedTouches[0].clientY;
    if (Math.abs(deltaY) < 40) return;
    stepSlide(deltaY > 0 ? 'next' : 'prev');
  };

  const current = EVENTS[activeIndex];
  const progress = ((activeIndex + 1) / TOTAL) * 100;

  const stageStyle = {
    '--px': pointerParallax.x.toFixed(3),
    '--py': pointerParallax.y.toFixed(3),
  };

  return (
    <section
      ref={containerRef}
      style={stageStyle}
      className={`event-stage dir-${direction}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      aria-label="Panache Events Showcase"
    >
      {/* Slow-drifting ambient backdrop layer */}
      <div
        className="event-stage__backdrop"
        style={{ backgroundImage: `url(${current.image})` }}
        aria-hidden="true"
      />

      {/* Ghost watermark index moving at a separate parallax rate */}
      <div className="event-stage__watermark" aria-hidden="true">
        {String(activeIndex + 1).padStart(2, '0')}
      </div>

      <div className="event-stage__inner">
        {/* LEFT: Animated Text */}
        <div className="event-stage__content">
          <div className="event-stage__counter">
            <span>{String(activeIndex + 1).padStart(2, '0')}</span>
            <span className="event-stage__divider">/</span>
            <span>{String(TOTAL).padStart(2, '0')}</span>
          </div>

          <div
            key={`text-${current.id}`}
            className={`event-stage__text-block is-${direction}`}
          >
            <p className="event-stage__tag">{current.tag}</p>
            <h1 className="event-stage__title">{current.title}</h1>
            <p className="event-stage__description">{current.description}</p>
          </div>

          <div className="event-stage__controls">
            <button
              type="button"
              className="event-stage__btn"
              onClick={() => stepSlide('prev')}
              aria-label="Previous event"
            >
              ↑ Prev
            </button>
            <button
              type="button"
              className="event-stage__btn"
              onClick={() => stepSlide('next')}
              aria-label="Next event"
            >
              Next ↓
            </button>
            <span className="event-stage__hint">Scroll or swipe to explore</span>
          </div>

          <div className="event-stage__progress-track" aria-hidden="true">
            <div
              className="event-stage__progress-fill"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* RIGHT: Depth-lined queue with multi-layer parallax */}
        <div className="event-stage__media">
          <div className="event-stage__frame">
            {EVENTS.map((item, idx) => {
              let offset = idx - activeIndex;
              if (offset > TOTAL / 2) offset -= TOTAL;
              if (offset < -TOTAL / 2) offset += TOTAL;

              let stateClass = 'is-hidden';
              if (offset === 0) stateClass = 'is-active';
              else if (offset === -1) stateClass = 'is-exit-prev';
              else if (offset === 1) stateClass = 'is-queued-1';
              else if (offset === 2) stateClass = 'is-queued-2';
              else if (offset === 3) stateClass = 'is-queued-3';

              return (
                <article
                  key={item.id}
                  className={`event-stage__card ${stateClass}`}
                  aria-hidden={offset !== 0}
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    className="event-stage__img"
                    loading={Math.abs(offset) <= 3 ? 'eager' : 'lazy'}
                    draggable="false"
                  />
                  <div className="event-stage__sheen" aria-hidden="true" />
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}