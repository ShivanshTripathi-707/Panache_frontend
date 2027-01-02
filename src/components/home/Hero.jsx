import vguLogo from '../../assets/vgu_logo.png';
import React from 'react';
import { motion } from 'framer-motion';
import panacheBackground from '../../assets/panache_bg.jpeg';
import './Home.css';

export default function Hero() {
  return (
    <section
      className="hero-after-layer hp-hero hp-hero--revealed"
      id="home"
      aria-label="Panache S17 Hero"
      style={{ '--hp-hero-bg': `url(${panacheBackground})` }}
    >
      <motion.div
        className="hp-hero-inner"
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
      >
        <img className="hp-logo" src={vguLogo} alt="PANACHE S17 logo" />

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
          <motion.a
            className="hp-btn hp-gold hp-btn--hero"
            href="#events"
            whileHover={{ scale: 1.04, y: -2 }}
            whileTap={{ scale: 0.97 }}
          >
            Explore the festival ↘
          </motion.a>
          <motion.a
            className="hp-btn hp-glass hp-btn--hero"
            href="#about"
            whileHover={{ scale: 1.04, y: -2 }}
            whileTap={{ scale: 0.97 }}
          >
            Discover Panache
          </motion.a>
        </div>

        <p className="hp-meta">✦ VGU JAIPUR · ✦ 2027 · ✦ SEASON 17</p>
      </motion.div>

      <a className="hp-scroll" href="#events" aria-label="Scroll to explore">
        <span className="hp-scroll__mouse" />
        <span className="hp-scroll__label">SCROLL</span>
      </a>
    </section>
  );
}