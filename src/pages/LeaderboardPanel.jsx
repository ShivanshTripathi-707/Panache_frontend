/**
 * Leaderboard panel (marks for Day 1 / 2 / 3, elimination, combined departments).
 * Login: a faculty college email + password (with access from the admin) OR the fixed panel ID.
 */
import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { api } from '../services/api.js';
import { toast } from '../utils/toast.js';
import { LB } from '../config.js';
import { VIEWS } from '../utils/leaderboard.js';
import LoginForm from '../components/forms/LoginForm.jsx';
import Tabs from '../components/ui/Tabs.jsx';
import { TextField } from '../components/ui/Fields.jsx';
import RankList from '../components/leaderboard/RankList.jsx';
import EntryEditor from '../components/leaderboard/EntryEditor.jsx';
import GroupsTab from '../components/leaderboard/GroupsTab.jsx';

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

export default function LeaderboardPanel() {
  const navigate = useNavigate();
  const isDashboard = useLocation().pathname.endsWith('dashboard');
  const [data, setData] = useState();
  const [tab, setTab] = useState('rankings');
  const [view, setView] = useState('overall');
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

  return (
    <section className="page">
      <div className="row">
        <h1>Leaderboard panel</h1>
        <button className="btn btn--ghost" onClick={() => api('/logout', { method: 'POST' }).then(() => navigate(LB))}>Logout</button>
      </div>

      <Tabs tabs={[{ key: 'rankings', label: 'Rankings' }, { key: 'groups', label: 'Combine departments' }]} active={tab} onChange={setTab}>
        {tab === 'rankings' ? (
          <>
            {selected && <EntryEditor entry={selected} onData={setData} />}
            <TextField label="Search a department or group" type="search" required={false} value={search} onChange={setSearch} />
            <Tabs tabs={VIEWS} active={view} onChange={setView}>
              <RankList entries={entries} view={view} selectedKey={selectedKey} onSelect={(key) => { setSelectedKey(key); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />
            </Tabs>
          </>
        ) : (
          <GroupsTab data={data} onData={setData} />
        )}
      </Tabs>
    </section>
  );
}
