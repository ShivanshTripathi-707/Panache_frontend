import { useRef } from 'react';
import useReveal from '../hooks/useReveal.js';

const BLOCKS = [
  ['About Panache', 'Panache is our three-day college festival with three categories: Panache, Pratistha and Pragati. Students pick events, compete and meet people across departments.'],
  ['Our mission', 'Give every student a stage, and make registration and event day simple for faculty, volunteers and participants.'],
  ['Our vision', 'A festival that is fair, well organised and remembered long after the last event.'],
];

export default function About() {
  const root = useRef();
  useReveal(root);

  return (
    <section className="page" ref={root}>
      <h1>College Name</h1>
      <div className="grid">
        {BLOCKS.map(([title, text]) => (
          <article className="card reveal" key={title}><h3>{title}</h3><p>{text}</p></article>
        ))}
      </div>
    </section>
  );
}
