import { useState } from 'react';
import Hero from '../components/home/Hero.jsx';
import ArenasSection from '../components/home/ArenasSection.jsx';
import AboutSection from '../components/home/AboutSection.jsx';
import ArtistsSection from '../components/home/ArtistsSection.jsx';
import CommunitySection from '../components/home/CommunitySection.jsx';
import '../components/home/Home.css';

export default function Home() {
  const [launched, setLaunched] = useState(false);
  const [railOpen, setRailOpen] = useState(false);

  return (
    <div className={`home-shell ${launched ? '' : 'is-scroll-locked'}`}>
      <Hero onLaunched={() => setLaunched(true)} />

      <div className={`rail-wrap ${railOpen ? 'is-open' : ''}`}>
        <button
          type="button"
          className="rail-toggle"
          aria-expanded={railOpen}
          aria-label={railOpen ? 'Close quick menu' : 'Open quick menu'}
          onClick={() => setRailOpen((prev) => !prev)}
        >
          {railOpen ? '✕' : '☰'}
        </button>

        <aside className="rail" aria-label="Quick navigation">
          <a href="#home" onClick={() => setRailOpen(false)}>⌂<small>Home</small></a>
          <a href="#events" onClick={() => setRailOpen(false)}>▦<small>Events</small></a>
          <a href="#artists" onClick={() => setRailOpen(false)}>♫<small>Artists</small></a>
          <a href="#about" onClick={() => setRailOpen(false)}>ⓘ<small>About</small></a>
          <a href="#query" onClick={() => setRailOpen(false)}>✉<small>Query</small></a>
        </aside>
      </div>

      <div className="post-launch-sections">
        <ArenasSection />
        <AboutSection />
        <ArtistsSection />
        <CommunitySection />
      </div>
    </div>
  );
}