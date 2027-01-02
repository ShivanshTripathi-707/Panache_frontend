import panacheCollege from '../../assets/panachecollege.jpeg';
import './Home.css';

export default function AboutSection() {
  return (
    <section className="hp-section hp-about" id="about">
      <div
        className="hp-about-img"
        style={{
          backgroundImage: `linear-gradient(0deg, #080b18aa, transparent), url(${panacheCollege})`,
        }}
      >
        <span className="hp-stamp">S17<br />2027</span>
      </div>
      <div>
        <p className="hp-eyebrow">MORE THAN A FESTIVAL</p>
        <h2>THE SPIRIT OF <span>PANACHE.</span></h2>
        <p>Panache brings the VGU community together to celebrate ideas, talent, teamwork and unforgettable moments.</p>
        <div className="hp-point">
          <span className="hp-icon">◎</span>
          <div>
            <h3>Our Vision</h3>
            <p>To create a vibrant platform where creativity, sportsmanship and innovation come together.</p>
          </div>
        </div>
        <div className="hp-point">
          <span className="hp-icon">↗</span>
          <div>
            <h3>Our Mission</h3>
            <p>To inspire, engage and empower students through an inclusive and memorable festival experience.</p>
          </div>
        </div>
      </div>
    </section>
  );
}