/**
 * A titled grid of cards.
 *   items: [{ title, text, image?, accent? }]
 *   variant: 'plain' | 'crew' (round photo)
 */
import Pic from '../ui/Pic.jsx';

export default function Showcase({ title, items, variant = 'plain' }) {
  return (
    <section className="page">
      <h2>{title}</h2>
      <div className="grid">
        {items.map((item) => (
          <article key={item.title + item.text} className={`card reveal showcase__card--${item.accent || variant}`}>
            {item.image && <Pic src={item.image} label={item.title} />}
            <h3>{item.title}</h3>
            <p>{item.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
