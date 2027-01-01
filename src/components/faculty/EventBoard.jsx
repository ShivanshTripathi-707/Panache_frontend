/** The three categories side by side ("long cards"). Click an event to start registering students for it. */
import { CATEGORIES } from '../../config.js';

export default function EventBoard({ events, selectedId, onSelect }) {
  return (
    <div className="board">
      {CATEGORIES.map((category) => {
        const list = events.filter((e) => e.category === category);
        return (
          <section className="board__col" data-cat={category} key={category}>
            <h3 className="board__head">{category}</h3>
            <div className="board__list">
              {!list.length && <p className="muted small">No events yet.</p>}
              {list.map((e) => (
                <button key={e._id} className={`event ${selectedId === e._id ? 'is-selected' : ''}`} onClick={() => onSelect(e._id)}>
                  <span className="event__name">{e.name} {e.isSpecial && <span className="tag">Special</span>}</span>
                  <span className={`event__seats ${e.seats ? '' : 'event__seats--none'}`}>
                    {e.seats ? `${e.seats - e.free} / ${e.seats} seats filled` : 'No seats for your department'}
                  </span>
                  <span className="muted small">{[e.date, e.time].filter(Boolean).join(' · ')}</span>
                </button>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
