import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <section className="hero hero--short">
      <h1 className="hero__title hero__title--sm">404</h1>
      <p className="hero__lead">Page not found</p>
      <Link className="btn" to="/">Home</Link>
    </section>
  );
}
