/** Top bar: logo, page links and the two public login buttons (admin / team / leaderboard are never linked). */
import { Link, NavLink } from 'react-router-dom';

const LINKS = [
  ['/', 'Home'], ['/about', 'About'], ['/team', 'Team'], ['/leaderboard', 'Leaderboard'], ['/query', 'Query'], ['/notifications', 'Notifications'],
];

export default function Navbar() {
  return (
    <header className="navbar">
      <Link to="/" className="navbar__logo">Panache<b>S17</b></Link>
      <nav className="navbar__links">
        {LINKS.map(([to, label]) => <NavLink key={to} to={to} end>{label}</NavLink>)}
      </nav>
      <div className="navbar__actions">
        <Link className="btn btn--sm" to="/student/login">Student login</Link>
        <Link className="btn btn--sm btn--alt" to="/faculty/login">Faculty login</Link>
      </div>
    </header>
  );
}
