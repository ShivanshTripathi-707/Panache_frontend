/** Top bar on desktop & glassmorphic bottom tab bar on mobile (admin / team / leaderboard panels are never linked). */
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  Info,
  Trophy,
  CalendarDays,
  GraduationCap,
  ShieldCheck,
  Bell,
  Users,
  MessageSquarePlus,
  Compass,
} from 'lucide-react';
import panacheLogo from '../../assets/panache_logo.png';
import './Layout.css';

const PRIMARY_LINKS = [
  { to: '/about', label: 'About', Icon: Info },
  { to: '/leaderboard', label: 'Leaderboard', Icon: Trophy },
];

const SECONDARY_LINKS = [
  { to: '/team', label: 'Teams', Icon: Users },
  { to: '/query', label: 'Query', Icon: MessageSquarePlus },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [nudgePaused, setNudgePaused] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 14);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  // Trigger the mobile tab slide hint 5s after mount; stop on hover/interaction
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDrawerOpen(true);
    }, 5000);
    return () => window.clearTimeout(timer);
  }, []);

  const isNotificationsActive = pathname.startsWith('/notifications');

  return (
    <>
      {/* Desktop Top Bar */}
      <header className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`}>
        <div className="navbar__inner">
          <Link to="/" className="navbar__logo" aria-label="Panache S17 Home">
            <img
              src={panacheLogo}
              alt="Panache Logo"
              className="navbar__logo-img"
            />
          </Link>

          <nav className="navbar__links" aria-label="Primary navigation">
            {PRIMARY_LINKS.map(({ to, label, Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `navbar__link ${isActive ? 'is-active' : ''}`
                }
              >
                <Icon size={16} strokeWidth={2} aria-hidden="true" />
                <span>{label}</span>
              </NavLink>
            ))}

            {/* Event tab is intentionally non-redirecting for now */}
            <button
              type="button"
              className="navbar__link navbar__link--event"
              aria-disabled="true"
              title="Event page coming soon"
            >
              <CalendarDays size={16} strokeWidth={2} aria-hidden="true" />
              <span>Event</span>
            </button>
          </nav>

          <div className="navbar__actions">
            <Link className="nav-btn nav-btn--student" to="/student/login">
              <GraduationCap size={16} strokeWidth={2} aria-hidden="true" />
              <span>Student Login</span>
            </Link>
            <Link className="nav-btn nav-btn--faculty" to="/faculty/login">
              <ShieldCheck size={16} strokeWidth={2} aria-hidden="true" />
              <span>Faculty Login</span>
            </Link>
            <Link
              to="/notifications"
              className={`nav-bell ${isNotificationsActive ? 'is-active' : ''}`}
              aria-label="Notifications"
              title="Notifications"
            >
              <Bell size={18} strokeWidth={2} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </header>

      {/* Desktop Bottom-Right Hover Menu: Teams & Query */}
      <aside className="corner-dock" aria-label="Quick navigation">
        <div className="corner-dock__menu">
          <Link
            to="/team"
            className={`corner-dock__item ${pathname.startsWith('/team') ? 'is-active' : ''}`}
          >
            <Users size={16} strokeWidth={2} aria-hidden="true" />
            <span>Teams</span>
          </Link>
          <Link
            to="/query"
            className={`corner-dock__item ${pathname.startsWith('/query') ? 'is-active' : ''}`}
          >
            <MessageSquarePlus size={16} strokeWidth={2} aria-hidden="true" />
            <span>Query</span>
          </Link>
        </div>

        <button
          type="button"
          className="corner-dock__trigger"
          aria-label="Open Teams and Query links"
        >
          <Compass size={18} strokeWidth={2} aria-hidden="true" />
          <span>More</span>
        </button>
      </aside>

      {/* Mobile Glassmorphic Bottom Tab Bar */}
      <nav
        className={`mobile-bottom-nav ${drawerOpen ? 'is-hint-ready' : ''} ${
          nudgePaused ? 'is-paused' : ''
        }`}
        aria-label="Mobile navigation"
        onMouseEnter={() => setNudgePaused(true)}
        onMouseLeave={() => setNudgePaused(false)}
        onTouchStart={() => setNudgePaused(true)}
        onFocusCapture={() => setNudgePaused(true)}
        onBlurCapture={() => setNudgePaused(false)}
      >
        <div className="mobile-bottom-nav__track">
          <Link
            to="/"
            className={`mobile-tab ${pathname === '/' ? 'is-active' : ''}`}
            aria-label="Home"
          >
            <img
              src={panacheLogo}
              alt="Panache"
              className="mobile-tab__logo"
            />
            <span>Home</span>
          </Link>

          {PRIMARY_LINKS.map(({ to, label, Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `mobile-tab ${isActive ? 'is-active' : ''}`
              }
            >
              <Icon size={18} strokeWidth={2} aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}

          <button
            type="button"
            className="mobile-tab mobile-tab--event"
            aria-disabled="true"
          >
            <CalendarDays size={18} strokeWidth={2} aria-hidden="true" />
            <span>Event</span>
          </button>

          {SECONDARY_LINKS.map(({ to, label, Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `mobile-tab ${isActive ? 'is-active' : ''}`
              }
            >
              <Icon size={18} strokeWidth={2} aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}

          <Link
            to="/student/login"
            className={`mobile-tab mobile-tab--student ${
              pathname.startsWith('/student') ? 'is-active' : ''
            }`}
          >
            <GraduationCap size={18} strokeWidth={2} aria-hidden="true" />
            <span>Student</span>
          </Link>

          <Link
            to="/faculty/login"
            className={`mobile-tab mobile-tab--faculty ${
              pathname.startsWith('/faculty') ? 'is-active' : ''
            }`}
          >
            <ShieldCheck size={18} strokeWidth={2} aria-hidden="true" />
            <span>Faculty</span>
          </Link>

          <Link
            to="/notifications"
            className={`mobile-tab ${isNotificationsActive ? 'is-active' : ''}`}
            aria-label="Notifications"
          >
            <Bell size={18} strokeWidth={2} aria-hidden="true" />
            <span>Alerts</span>
          </Link>
        </div>
      </nav>
    </>
  );
}