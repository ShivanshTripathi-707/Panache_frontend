/** Top of the Home page: login buttons first, then the animated title and countdown (GSAP). */
import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import Countdown from './Countdown.jsx';

export default function Hero() {
  const root = useRef();

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const context = gsap.context(() => {
      gsap.from('.hero__char', { yPercent: 110, opacity: 0, stagger: 0.06, duration: 0.8, ease: 'power3.out' });
      gsap.from('.hero__fade', { y: 24, opacity: 0, stagger: 0.12, delay: 0.5, duration: 0.7, ease: 'power2.out' });
    }, root);
    return () => context.revert();
  }, []);

  return (
    <section className="hero" ref={root}>
      <i className="orb orb--1" /><i className="orb orb--2" /><i className="orb orb--3" />

      <div className="hero__login hero__fade">
        <Link className="btn" to="/student/login">Student login</Link>
        <Link className="btn btn--alt" to="/faculty/login">Faculty login</Link>
      </div>

      <p className="hero__eyebrow hero__fade">S17 · 23 – 25 January 2027</p>
      <h1 className="hero__title" aria-label="Panache">
        {'Panache'.split('').map((c, i) => <span className="hero__char" key={i}>{c}</span>)}
      </h1>
      <p className="hero__lead hero__fade">Three days. Three stages. One festival.</p>
      <div className="hero__fade"><Countdown /></div>
    </section>
  );
}
