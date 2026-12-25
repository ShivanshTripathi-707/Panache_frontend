/**
 * hooks/useReveal.js
 * Scroll reveal with GSAP: every element with class "reveal" inside `ref` fades/slides in once
 * when it scrolls into view. Only transform + opacity are animated (cheap, no lag).
 */
import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function useReveal(ref) {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const context = gsap.context(() => {
      gsap.set('.reveal', { opacity: 0, y: 28 });
      ScrollTrigger.batch('.reveal', {
        start: 'top 92%',
        once: true,
        onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, stagger: 0.1, duration: 0.6, ease: 'power2.out' }),
      });
    }, ref);

    return () => context.revert();
  }, [ref]);
}
