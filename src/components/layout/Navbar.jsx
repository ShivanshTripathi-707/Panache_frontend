/** Top bar on desktop, compact top header + glassmorphic bottom tab bar on mobile (admin / team / leaderboard panels are never linked). */
import { useEffect, useRef, useState } from 'react';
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
  { to: '/decorem', label: 'Decorem', Icon: Info },
  { to: '/leaderboard', label: 'Leaderboard', Icon: Trophy },
];

const SECONDARY_LINKS = [
  { to: '/team', label: 'Teams', Icon: Users },
  { to: '/query', label: 'Query', Icon: MessageSquarePlus },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();

  const navRef = useRef(null);
  const hintCancelledRef = useRef(false);

  // Change to dynamic count/flag from API or state whenever ready
  const unreadCount = 1;
  const showNewTag = true;
  const badgeText = unreadCount > 0 ? String(unreadCount) : showNewTag ? 'NEW' : '';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 14);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Slide mobile tabs left -> right -> back at 5s; stop on any user interaction
  useEffect(() => {
    let rafId = 0;
    let cancelled = false;

    const cancelHint = () => {
      hintCancelledRef.current = true;
      cancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
    };

    const runSlideHint = () => {
      const el = navRef.current;
      if (!el || cancelled || hintCancelledRef.current) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      const maxScroll = el.scrollWidth - el.clientWidth;
      if (maxScroll <= 8) return;

      const target = Math.min(maxScroll, Math.max(48, maxScroll * 0.65));
      const easeInOut = (t) =>
        t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

      const animateLeg = (from, to, duration) =>
        new Promise((resolve) => {
          const start = performance.now();
          const step = (now) => {
            if (cancelled || hintCancelledRef.current) return resolve();
            const p = Math.min(1, (now - start) / duration);
            el.scrollLeft = from + (to - from) * easeInOut(p);
            if (p < 1) {
              rafId = requestAnimationFrame(step);
            } else {
              resolve();
            }
          };
          rafId = requestAnimationFrame(step);
        });

      (async () => {
        await animateLeg(0, target, 650);
        await new Promise((r) => setTimeout(r, 220));
        await animateLeg(target, 0, 700);
      })();
    };

    const timer = window.setTimeout(runSlideHint, 5000);

    window.addEventListener('pointerdown', cancelHint, { passive: true, once: true });
    window.addEventListener('touchstart', cancelHint, { passive: true, once: true });
    window.addEventListener('wheel', cancelHint, { passive: true, once: true });
    window.addEventListener('keydown', cancelHint, { once: true });

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('pointerdown', cancelHint);
      window.removeEventListener('touchstart', cancelHint);
      window.removeEventListener('wheel', cancelHint);
      window.removeEventListener('keydown', cancelHint);
    };
  }, [pathname]);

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

            <NavLink
              to="/event"
              className={({ isActive }) =>
                `navbar__link navbar__link--event ${isActive ? 'is-active' : ''}`
              }
            >
              <CalendarDays size={16} strokeWidth={2} aria-hidden="true" />
              <span>Event</span>
            </NavLink>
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
              aria-label={`Notifications${badgeText ? ` (${badgeText})` : ''}`}
              title="Notifications"
            >
              <Bell size={18} strokeWidth={2} aria-hidden="true" />
              {badgeText && (
                <span className="nav-badge" aria-hidden="true">
                  {badgeText}
                </span>
              )}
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

      {/* Mobile Top Bar: Logo on left, Notifications bell right beside it */}
      <div className="mobile-top-bar">
        <Link
          to="/"
          className="mobile-top-logo"
          aria-label="Panache S17 Home"
        >
          <img
            src={panacheLogo}
            alt="Panache Logo"
            className="mobile-top-logo__img"
          />
        </Link>

        <Link
          to="/notifications"
          className={`mobile-top-bell ${isNotificationsActive ? 'is-active' : ''}`}
          aria-label={`Notifications${badgeText ? ` (${badgeText})` : ''}`}
          title="Notifications"
        >
          <Bell size={18} strokeWidth={2} aria-hidden="true" />
          <span>Notifications</span>
          {badgeText && (
            <span className="nav-badge nav-badge--mobile" aria-hidden="true">
              {badgeText}
            </span>
          )}
        </Link>
      </div>

      {/* Mobile Glassmorphic Bottom Tab Bar (tabs only) */}
      <nav
        ref={navRef}
        className="mobile-bottom-nav"
        aria-label="Mobile navigation"
        onPointerEnter={() => {
          hintCancelledRef.current = true;
        }}
        onTouchStart={() => {
          hintCancelledRef.current = true;
        }}
      >
        <div className="mobile-bottom-nav__track">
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

          <NavLink
            to="/event"
            className={({ isActive }) =>
              `mobile-tab mobile-tab--event ${isActive ? 'is-active' : ''}`
            }
          >
            <CalendarDays size={18} strokeWidth={2} aria-hidden="true" />
            <span>Event</span>
          </NavLink>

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
        </div>
      </nav>
    </>
  );
}