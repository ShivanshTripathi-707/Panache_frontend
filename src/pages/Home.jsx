import { useRef } from 'react';
import Hero from '../components/home/Hero.jsx';
import Marquee from '../components/home/Marquee.jsx';
import Showcase from '../components/home/Showcase.jsx';
import useReveal from '../hooks/useReveal.js';
import { categories, previous, crew } from '../data/homeData.js';

export default function Home() {
  const root = useRef();
  useReveal(root);   // GSAP: cards slide in as you scroll

  return (
    <div ref={root}>
      <Hero />
      {/* <Marquee /> */}
      <Showcase title="Three stages" items={categories} />
      <Showcase title="Previous Panache" items={previous} />
      <Showcase title="The people behind Panache" items={crew} variant="crew" />
    </div>
  );
}
