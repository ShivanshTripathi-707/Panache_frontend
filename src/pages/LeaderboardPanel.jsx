/**
 * Leaderboard panel: score one day at a time (only that day is shown) and elimination.
 * Login: a faculty college email + password (with access from the admin) OR the fixed panel ID.
 */
import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { api, logout } from '../services/api.js';
import { toast } from '../utils/toast.js';
import { LB } from '../config.js';
import LoginForm from '../components/forms/LoginForm.jsx';
import Tabs from '../components/ui/Tabs.jsx';
import { TextField } from '../components/ui/Fields.jsx';
import RankList from '../components/leaderboard/RankList.jsx';
import EntryEditor from '../components/leaderboard/EntryEditor.jsx';

function LoginView({ onDone }) {
  const [mode, setMode] = useState('email');
  return (
    <section className="page page--center">
      <Tabs tabs={[{ key: 'email', label: 'College email' }, { key: 'id', label: 'Fixed ID' }]} active={mode} onChange={setMode}>
        {mode === 'email'
          ? <LoginForm key="email" title="Leaderboard login" path="/leaderboard/login" onDone={onDone} fields={[{ name: 'email', label: 'College email ID', kind: 'email' }, { name: 'password', label: 'Password', kind: 'password' }]} />
          : <LoginForm key="id" title="Leaderboard login" path="/leaderboard/login" onDone={onDone} fields={[{ name: 'id', label: 'Panel ID', kind: 'text' }, { name: 'password', label: 'Password', kind: 'password' }]} />}
      </Tabs>
    </section>
  );
}

const DAY_TABS = [
  { key: 'd1', label: 'Day 1' }, { key: 'd2', label: 'Day 2' }, { key: 'd3', label: 'Day 3' }, { key: 'overall', label: 'Overall ranking' },
];
const LAST_DAY = 'panache:lb:day';
const recallDay = () => {
  try { const day = localStorage.getItem(LAST_DAY); return ['d1', 'd2', 'd3'].includes(day) ? day : 'd1'; } catch { return 'd1'; }
};

export default function LeaderboardPanel() {
  const navigate = useNavigate();
  const isDashboard = useLocation().pathname.endsWith('dashboard');
  const [data, setData] = useState();
  const [view, setView] = useState(recallDay);
  const [lastDay, setLastDay] = useState(recallDay);
  const [search, setSearch] = useState('');
  const [selectedKey, setSelectedKey] = useState(null);

  useEffect(() => {
    if (!isDashboard) return;
    api('/leaderboard/board').then(setData).catch((e) => {
      toast(e.message || 'Please log in again.', 'error');
      navigate(LB);
    });
  }, [isDashboard, navigate]);

  if (!isDashboard) return <LoginView onDone={() => navigate(`${LB}/dashboard`)} />;
  if (!data) return <div className="page">Loading…</div>;

  const needle = search.trim().toLowerCase();
  const entries = data.entries.filter((e) => e.name.toLowerCase().includes(needle));
  const selected = data.entries.find((e) => e.key === selectedKey);
  const choose = (next) => {
    setView(next);
    if (next === 'overall') return;
    setLastDay(next);
    try { localStorage.setItem(LAST_DAY, next); } catch { /* no storage */ }
  };
  const pick = (key) => {
    setSelectedKey(key);
    if (view === 'overall') choose(lastDay);   // points are always entered on a day
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section className="page">
      <div className="row">
        <h1>Leaderboard panel</h1>
        <button className="btn btn--ghost" onClick={() => logout('leaderboard').then(() => navigate(LB))}>Logout</button>
      </div>

      <Tabs tabs={DAY_TABS} active={view} onChange={choose} />
      {view !== 'overall' && selected && (
        <EntryEditor key={`${selected.key}:${view}`} entry={selected} day={Number(view[1])} events={data.events || []} onData={setData} />
      )}
      {view !== 'overall' && !selected && <p className="muted">Select a department below to enter its Day {view[1]} points.</p>}
      <TextField label="Search a department" type="search" required={false} value={search} onChange={setSearch} />
      <RankList entries={entries} view={view} selectedKey={selectedKey} onSelect={pick} />
    </section>
  );
}
