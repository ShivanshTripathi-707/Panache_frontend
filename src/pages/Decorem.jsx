import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import panacheBg from '../assets/panache_bg.jpeg';
import './PagesStyles/Decorem.css';

const SECTIONS = [
  {
    id: 'rules',
    title: 'I. Rules & Regulations',
    items: [
      '1. All participants must carry a valid college ID card and registration pass at all times.',
      '2. Any changes to the day-wise schedule require at least 2 hours notice for minor edits and 4 hours for major changes.',
      '3. Strict adherence to the finalized rulebook is mandatory across Panache, Pratishtha, and Pragati.',
      '4. Misbehavior toward organizing or ground tech staff will result in immediate disqualification.',
      '5. On-spot additions, removals, or replacements require valid approval from higher authorities.',
    ],
  },
  {
    id: 'terms',
    title: 'II. Terms & Conditions',
    items: [
      '1. Decisions made by the judging panel and organizing committee are final and binding.',
      '2. Participants are responsible for their personal belongings and equipment within campus venues.',
      '3. The organizing team reserves the right to modify event timings or venues in unforeseen circumstances.',
      '4. By registering, participants agree to follow all campus safety and decorum guidelines.',
      '5. Event photography and media may be used for official promotional purposes.',
    ],
  },
];

const RULEBOOK_PDF_URL = '/rulebook.pdf';

const Decorem = () => {
  const [unrolled, setUnrolled] = useState(false);
  const [autoRead, setAutoRead] = useState(true);
  const [typedText, setTypedText] = useState({});
  const [activeKey, setActiveKey] = useState(null);
  const [isDone, setIsDone] = useState(false);
  const [runId, setRunId] = useState(0);

  const autoReadRef = useRef(autoRead);
  const spokenKeysRef = useRef(new Set());

  useEffect(() => {
    autoReadRef.current = autoRead;
    if (!autoRead && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, [autoRead]);

  const speakLine = useCallback((text) => {
    if (!autoReadRef.current) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    try {
      const cleanText = text.replace(/^(I+|V|X)\.\s+/, '').replace(/^\d+\.\s+/, '');
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.rate = 0.96;
      utterance.pitch = 1;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    } catch {
      // Ignore speech errors on restricted browsers
    }
  }, []);

  const queue = useMemo(() => {
    const list = [];
    SECTIONS.forEach((sec) => {
      list.push({ key: `${sec.id}-title`, text: sec.title, speak: true });
      sec.items.forEach((item, idx) => {
        list.push({ key: `${sec.id}-${idx}`, text: item, speak: true });
      });
    });
    return list;
  }, []);

  // Unroll scroll on mount
  useEffect(() => {
    const t = setTimeout(() => setUnrolled(true), 180);
    return () => clearTimeout(t);
  }, []);

  // Cleanup speech on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Sequential, slower typewriter that keeps all completed lines visible
  useEffect(() => {
    if (!unrolled || isDone) return;

    let cancelled = false;
    let lineIdx = 0;
    let charIdx = 0;
    let timeoutId = null;

    spokenKeysRef.current.clear();
    setTypedText({});
    setActiveKey(queue[0]?.key ?? null);

    const step = () => {
      if (cancelled) return;

      if (lineIdx >= queue.length) {
        setActiveKey(null);
        setIsDone(true);
        return;
      }

      const current = queue[lineIdx];
      setActiveKey(current.key);

      if (charIdx === 0 && current.speak && !spokenKeysRef.current.has(current.key)) {
        spokenKeysRef.current.add(current.key);
        speakLine(current.text);
      }

      charIdx += 1;
      const slice = current.text.slice(0, charIdx);

      setTypedText((prev) => ({
        ...prev,
        [current.key]: slice,
      }));

      if (charIdx < current.text.length) {
        timeoutId = setTimeout(step, 58);
      } else {
        lineIdx += 1;
        charIdx = 0;
        timeoutId = setTimeout(step, 420);
      }
    };

    timeoutId = setTimeout(step, 550);

    return () => {
      cancelled = true;
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [unrolled, isDone, runId, queue, speakLine]);

  const handleSkip = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    const full = {};
    queue.forEach((q) => {
      full[q.key] = q.text;
    });
    setTypedText(full);
    setActiveKey(null);
    setIsDone(true);
  };

  const handleReplay = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setTypedText({});
    setActiveKey(null);
    setIsDone(false);
    setRunId((prev) => prev + 1);
  };

  const handleToggleAutoRead = () => {
    setAutoRead((prev) => {
      const next = !prev;
      if (next && activeKey) {
        const currentEntry = queue.find((item) => item.key === activeKey);
        if (currentEntry) {
          setTimeout(() => speakLine(currentEntry.text), 50);
        }
      }
      return next;
    });
  };

  return (
    <div
      className="decorum-page"
      style={{ '--decorum-bg-url': `url(${panacheBg})` }}
    >
      <div className="decorum-wrapper">
        <div className="decorum-controls">
          <button
            type="button"
            className={`decorum-ctrl-btn ${autoRead ? 'active' : ''}`}
            onClick={handleToggleAutoRead}
          >
            {autoRead ? 'Auto Read: ON' : 'Auto Read: OFF'}
          </button>

          {!isDone ? (
            <button type="button" className="decorum-ctrl-btn" onClick={handleSkip}>
              Show All
            </button>
          ) : (
            <button type="button" className="decorum-ctrl-btn" onClick={handleReplay}>
              Replay Scroll
            </button>
          )}
        </div>

        <div className={`parchment-scroll ${unrolled ? 'unrolled' : ''}`}>
          <div className="scroll-rod scroll-rod--top">
            <span className="rod-cap rod-cap--left" />
            <span className="rod-cap rod-cap--right" />
          </div>

          <div className="parchment-body">
            <header className="parchment-header">
              <p className="parchment-eyebrow">Official Decree &bull; Code of Conduct</p>
              <h1 className="parchment-title">Decorum &amp; Rulebook</h1>
              <div className="parchment-divider" />
            </header>

            <div className="parchment-content">
              {SECTIONS.map((sec) => {
                const titleKey = `${sec.id}-title`;
                const titleText = typedText[titleKey] || '';
                const showTitle = titleKey in typedText;

                return (
                  <section className="parchment-section" key={sec.id}>
                    {showTitle && (
                      <h2 className="parchment-heading">
                        {titleText}
                        {!isDone && activeKey === titleKey && (
                          <span className="ink-cursor">|</span>
                        )}
                      </h2>
                    )}

                    <ul className="parchment-list">
                      {sec.items.map((item, idx) => {
                        const lineKey = `${sec.id}-${idx}`;
                        if (!(lineKey in typedText)) return null;
                        const line = typedText[lineKey] || '';

                        return (
                          <li key={lineKey}>
                            {line}
                            {!isDone && activeKey === lineKey && (
                              <span className="ink-cursor">|</span>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </section>
                );
              })}
            </div>

            <footer className="parchment-footer">
              <a
                href={RULEBOOK_PDF_URL}
                download="Rulebook.pdf"
                className="wax-download-btn"
              >
                Download Rulebook PDF
              </a>
            </footer>
          </div>

          <div className="scroll-rod scroll-rod--bottom">
            <span className="rod-cap rod-cap--left" />
            <span className="rod-cap rod-cap--right" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Decorem;