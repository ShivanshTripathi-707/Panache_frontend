import panacheCulture from '../../assets/panacheculture.jpeg';
import img7 from '../../assets/img7.jpeg';
import img8 from '../../assets/img8.jpeg';
import img9 from '../../assets/img9.jpeg';
import img10 from '../../assets/img10.jpeg';
import img11 from '../../assets/img11.jpeg';
import img12 from '../../assets/img12.jpeg';
import img13 from '../../assets/img13.jpeg';
import img14 from '../../assets/img14.jpeg';
import img17 from '../../assets/img17.jpeg';
import img18 from '../../assets/img18.jpeg';
import img19 from '../../assets/img19.jpeg';
import './Home.css';

const MEMORIES = [
  { label: 'THE CROWD', img: img7 },
  { label: 'THE PERFORMANCE', img: img8 },
  { label: 'THE GAME', img: img9 },
  { label: 'STAGE LIGHTS', img: img10 },
  { label: 'BACKSTAGE', img: img11 },
  { label: 'ARENA ROAR', img: img12 },
  { label: 'FINALE NIGHT', img: img13 },
  { label: 'CAMPUS PULSE', img: img14 },
  { label: 'SPOTLIGHT', img: img17 },
  { label: 'CREW ENERGY', img: img18 },
  { label: 'LEGACY', img: img19 },
];

export default function ArtistsSection() {
  return (
    <section className="hp-section hp-artist" id="artists">
      <div
        className="hp-banner"
        style={{
          backgroundImage: `linear-gradient(90deg, #151327e8, #15132755), url(${panacheCulture})`,
        }}
      >
        <div>
          <p className="hp-eyebrow">THE NIGHT EVERYONE WAITS FOR</p>
          <h2>THIS YEAR&apos;S<br /><span>HEADLINER.</span></h2>
          <p>One stage. One electrifying night. Artist announcement coming soon.</p>
          <span className="hp-coming">ARTIST REVEAL SOON ✦</span>
        </div>
      </div>

      <div className="hp-past">
        <p className="hp-eyebrow">MEMORIES THAT STAY</p>
        <h2>PAST PANACHE <span>MOMENTS</span></h2>
      </div>

      <div className="hp-memories">
        {MEMORIES.map((m) => (
          <div
            key={m.label}
            className="hp-memory"
            style={{ backgroundImage: `url(${m.img})` }}
          >
            {m.label}
          </div>
        ))}
      </div>
    </section>
  );
}