import img16 from '../../assets/img16.jpeg';
import './Home.css';

export default function FestivalShowcase() {
  return (
    <>
      <aside className="rail" aria-label="Quick navigation">
        <a href="#home">⌂<small>Home</small></a>
        <a href="#events">▦<small>Events</small></a>
        <a href="#artists">♫<small>Artists</small></a>
        <a href="#about">ⓘ<small>About</small></a>
        <a href="#query">✉<small>Query</small></a>
      </aside>

      <section
        className="hp-hero"
        id="home"
        style={{ '--hp-hero-bg': `url(${img16})` }}
      >
        <div className="orb o1" />
        <div className="orb o2" />
        <div className="orb o3" />
        <div className="hp-hero-inner">
          <p className="hp-eyebrow">
            <i className="hp-dot" />VGU STUDENT COUNCIL PRESENTS · SEASON 17
          </p>
          <p className="hp-tagline">
            THREE REALMS. ONE CAMPUS. <span>ENDLESS ENERGY.</span>
          </p>
          <p className="hp-sub">
            A celebration of culture, sports, technology and the people who make it unforgettable.
          </p>
          <div className="hp-actions">
            <a className="hp-btn hp-gold" href="#events">Explore the festival ↘</a>
            <a className="hp-btn hp-glass" href="#about">Discover Panache</a>
          </div>
          <p className="hp-meta">✦ VGU JAIPUR · ✦ 2027 · ✦ SEASON 17</p>
        </div>
        <a className="hp-scroll" href="#events">SCROLL TO EXPLORE</a>
      </section>
    </>
  );
}