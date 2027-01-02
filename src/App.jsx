/** All pages and their addresses. Pages are loaded on demand (lazy) to keep the first load small. */
import { lazy, Suspense } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { ADMIN, TEAM, LB, ATTENDANCE, MONITOR } from './config.js';
import Navbar from './components/layout/Navbar.jsx';
import Footer from './components/layout/Footer.jsx';
import PageTransition from './components/layout/PageTransition.jsx';
import Home from './pages/Home.jsx';

const Decorem = lazy(() => import('./pages/Decorem.jsx'));
const Team = lazy(() => import('./pages/Team.jsx'));
const Leaderboard = lazy(() => import('./pages/Leaderboard.jsx'));
const QueryPage = lazy(() => import('./pages/Query.jsx'));
const Student = lazy(() => import('./pages/Student.jsx'));
const FacultyLogin = lazy(() => import('./pages/FacultyLogin.jsx'));
const FacultyDashboard = lazy(() => import('./pages/FacultyDashboard.jsx'));
const TeamPanel = lazy(() => import('./pages/TeamPanel.jsx'));
const Admin = lazy(() => import('./pages/Admin.jsx'));
const LeaderboardPanel = lazy(() => import('./pages/LeaderboardPanel.jsx'));
const AttendancePanel = lazy(() => import('./pages/AttendancePanel.jsx'));
const Notifications = lazy(() => import('./pages/Notifications.jsx'));
const MonitorPanel = lazy(() => import('./pages/MonitorPanel.jsx'));
const EventPage = lazy(() => import('./pages/Event.jsx'));
const NotFound = lazy(() => import('./pages/NotFound.jsx'));

export default function App() {
  const location = useLocation();
  // The public navbar is hidden inside the private panels
  const isPanel = [ADMIN, TEAM, LB, ATTENDANCE, MONITOR].some((base) => location.pathname.startsWith(base));

  return (
    <>
      {!isPanel && <Navbar />}
      <Suspense fallback={<div className="page">Loading…</div>}>
        <AnimatePresence mode="wait" initial={false}>
          <PageTransition key={location.pathname}>
            <Routes location={location}>
              <Route path="/" element={<Home />} />
              <Route path="/decorem" element={<Decorem />} />
              <Route path="/team" element={<Team />} />
              <Route path="/leaderboard" element={<Leaderboard />} />
              <Route path="/query" element={<QueryPage />} />
              <Route path="/event" element={<EventPage />} />

              <Route path="/student/login" element={<Student />} />
              <Route path="/student/dashboard" element={<Student />} />
              <Route path="/faculty/login" element={<FacultyLogin />} />
              <Route path="/faculty/dashboard" element={<FacultyDashboard />} />

              <Route path={TEAM} element={<TeamPanel />} />
              <Route path={`${TEAM}/dashboard`} element={<TeamPanel />} />
              <Route path={ADMIN} element={<Admin />} />
              <Route path={`${ADMIN}/dashboard`} element={<Admin />} />
              <Route path={LB} element={<LeaderboardPanel />} />
              <Route path={`${LB}/dashboard`} element={<LeaderboardPanel />} />

              <Route path={ATTENDANCE} element={<AttendancePanel />} />
              <Route path={`${ATTENDANCE}/dashboard`} element={<AttendancePanel />} />
              <Route path={MONITOR} element={<MonitorPanel />} />
              <Route path={`${MONITOR}/dashboard`} element={<MonitorPanel />} />
              <Route path="/notifications" element={<Notifications />} />

              <Route path="*" element={<NotFound />} />
            </Routes>
          </PageTransition>
        </AnimatePresence>
      </Suspense>
      {!isPanel && <Footer />}
    </>
  );
}
