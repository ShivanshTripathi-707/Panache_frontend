import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import panache from '../../assets/img2.jpeg';
import pratistha from '../../assets/img3.jpeg';
import pragati from '../../assets/panachetech.jpeg';
import './Home.css';

const ARENAS = [
  {
    key: 'panache',
    kicker: '01 / CULTURE · EXPRESS YOURSELF',
    title: 'PANACHE',
    quote: '“Where talent takes the spotlight.”',
    copy: 'Step into the spotlight with music, dance, fashion and performances that celebrate creativity.',
    cta: 'Explore cultural events ↗',
    detailTitle: 'PANACHE — CULTURAL ARENA',
    detailText: 'Dance, music, ramp walk and creative performances. Let your talent take the spotlight.',
    accent: '#ff4f9a',
    img: panache,
    days: {
      day1: [
        'Solo Singing (Classical)',
        'Group Folk Dance',
        'Street Play (Nukkad Natak)',
        'Poetry Slam',
        'Mehendi Art',
        'Face Painting',
        'Stand-Up Comedy',
      ],
      day2: [
        'Battle of Bands',
        'Solo Western Dance',
        'Fashion Walk (Ramp)',
        'Beatboxing Showcase',
        'Mime Act',
        'Live Sketching',
        'Duet Singing',
      ],
      day3: [
        'Mega Group Dance',
        'Mr. & Ms. Panache',
        'Rap Battle',
        'Acoustic Night',
        'Stage Drama Finale',
        'Classical Instrumental',
        'DJ War Finale',
      ],
    },
  },
  {
    key: 'pratishtha',
    kicker: '02 / SPORTS · PLAY WITH PRIDE',
    title: 'PRATISHTHA',
    quote: '“Compete with spirit. Rise with pride.”',
    copy: 'Bring your team spirit to the arena, challenge yourself and celebrate sportsmanship.',
    cta: 'Explore sports events ↗',
    detailTitle: 'PRATISHTHA — SPORTS ARENA',
    detailText: 'Volleyball, basketball and more. Bring your team spirit and compete with pride.',
    accent: '#45d8ed',
    img: pratistha,
    days: {
      day1: [
        'Cricket (League)',
        'Football (Knockout)',
        'Volleyball (Men)',
        'Chess Championship',
        'Carrom Singles',
        '100m Sprint',
        'Shot Put',
      ],
      day2: [
        'Basketball (3v3)',
        'Volleyball (Women)',
        'Badminton Singles',
        'Table Tennis Singles',
        'Kabaddi (League)',
        'Tug of War',
        'Long Jump',
      ],
      day3: [
        'Cricket Finale',
        'Football Finale',
        'Basketball Finale',
        'Badminton Doubles',
        'Table Tennis Doubles',
        '4x100m Relay',
        'Kabaddi Finale',
      ],
    },
  },
  {
    key: 'pragati',
    kicker: '03 / TECH + GAMING',
    title: 'PRAGATI',
    quote: '“Build. Battle. Break boundaries.”',
    copy: 'Innovation meets competition through technology, coding, hackathons and gaming.',
    collab: true,
    cta: 'Explore tech events ↗',
    detailTitle: 'PRAGATI — TECH + GAMING ARENA',
    detailText: 'Hackathons, Free Fire MAX and technology events, in collaboration with CODERED.',
    accent: '#ad85ff',
    img: pragati,
    days: {
      day1: [
        '24-Hour Hackathon',
        'Blind Coding',
        'Web Design Sprint',
        'Tech Quiz',
        'Prompt Engineering',
        'Free Fire MAX (Qualifiers)',
        'BGMI Squad Clash',
      ],
      day2: [
        'Competitive Coding',
        'UI/UX Design Challenge',
        'Debug the Bug',
        'CTF Cyber Quest',
        'Robo Race',
        'Valorant Knockouts',
        'FIFA Console Cup',
      ],
      day3: [
        'Hackathon Grand Pitch',
        'AI/ML Mini Challenge',
        'Ideathon Finale',
        'Robo Soccer',
        'Free Fire MAX Finale',
        'Valorant Grand Finale',
        'Hardware Expo',
      ],
    },
  },
];

const DAY_META = [
  { key: 'day1', label: 'DAY 1' },
  { key: 'day2', label: 'DAY 2' },
  { key: 'day3', label: 'DAY 3' },
];

function ArenaSchedulePanel({ arena, onClose, className = '' }) {
  return (
    <motion.div
      key={arena.key}
      className={`arena-schedule ${className}`}
      style={{ '--arena-accent': arena.accent }}
      initial={{ opacity: 0, y: 18, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -12, scale: 0.98 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="arena-schedule__head">
        <h4>
          {arena.title} <span>EVENT LINEUP</span>
        </h4>
        <button
          type="button"
          className="arena-schedule__close"
          onClick={onClose}
          aria-label="Close event list"
        >
          Close ✕
        </button>
      </div>

      <div className="arena-days-grid">
        {DAY_META.map((day, dIdx) => (
          <motion.div
            key={day.key}
            className="arena-day-col"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.35,
              delay: dIdx * 0.08,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <div className="arena-day-col__title">
              <span>{day.label}</span>
              <small>{arena.days[day.key].length} Events</small>
            </div>

            <ul className="arena-event-list">
              {arena.days[day.key].map((eventName, eIdx) => (
                <motion.li
                  key={eventName}
                  className="arena-event-item"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{
                    duration: 0.25,
                    delay: dIdx * 0.08 + eIdx * 0.035,
                  }}
                  whileHover={{ x: 6, scale: 1.015 }}
                >
                  {eventName}
                </motion.li>
              ))}
            </ul>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

export default function ArenasSection() {
  const [selected, setSelected] = useState(null);

  const handleSelect = (arena) => {
    const isClosing = selected?.key === arena.key;
    setSelected(isClosing ? null : arena);

    if (!isClosing) {
      setTimeout(() => {
        const isMobile = window.innerWidth <= 900;
        const targetId = isMobile ? `arena-mobile-${arena.key}` : 'arenaSchedule';
        document.getElementById(targetId)?.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
        });
      }, 90);
    }
  };

  return (
    <section className="hp-section hp-events" id="events">
      <div className="hp-heading">
        <p className="hp-eyebrow">FIND YOUR ARENA</p>
        <h2>THREE WORLDS. <span>ONE PANACHE.</span></h2>
        <p>Different passions, one unforgettable campus experience.</p>
      </div>

      <div className="hp-cards">
        {ARENAS.map((a) => {
          const isActive = selected?.key === a.key;
          return (
            <div key={a.key} className="hp-card-slot">
              <article
                className={`hp-card hp-${a.key} ${isActive ? 'is-selected' : ''}`}
              >
                <div className="hp-photo" style={{ backgroundImage: `url(${a.img})` }} />
                <div className="hp-shade" />
                <div className="hp-card-inner">
                  <div className="hp-kicker">{a.kicker}</div>
                  <h3>{a.title}</h3>
                  <p className="hp-quote">{a.quote}</p>
                  <p>{a.copy}</p>
                  {a.collab && (
                    <p className="hp-collab">
                      IN COLLABORATION WITH <b>CODE<span className="red">RED</span></b>
                    </p>
                  )}
                  <button type="button" onClick={() => handleSelect(a)}>
                    {isActive ? 'Hide events ↑' : a.cta}
                  </button>
                </div>
              </article>

              {/* Mobile: opens directly below the clicked card */}
              <div id={`arena-mobile-${a.key}`} className="arena-schedule-mobile-wrap">
                <AnimatePresence>
                  {isActive && (
                    <ArenaSchedulePanel
                      arena={a}
                      onClose={() => setSelected(null)}
                      className="arena-schedule--mobile"
                    />
                  )}
                </AnimatePresence>
              </div>
            </div>
          );
        })}
      </div>

      <div className="hp-detail" id="arenaSchedule">
        <div>
          <span className="hp-eyebrow">YOUR FESTIVAL. YOUR CHOICE.</span>
          <h3 id="detailTitle">{selected ? selected.detailTitle : 'Choose an arena to explore'}</h3>
          <p id="detailText">
            {selected ? selected.detailText : 'Select any event card above to view its Day 1, Day 2, and Day 3 events.'}
          </p>
        </div>
        <span className="hp-star" aria-hidden="true">✳</span>
      </div>

      {/* Desktop: opens full-width below all three cards */}
      <AnimatePresence mode="wait">
        {selected && (
          <ArenaSchedulePanel
            arena={selected}
            onClose={() => setSelected(null)}
            className="arena-schedule--desktop"
          />
        )}
      </AnimatePresence>
    </section>
  );
}