/** Admin overview: registration switch, public leaderboard switch, email test, panel logins and links. */
import { useState } from 'react';
import { api } from '../../services/api.js';
import { toast, fail } from '../../utils/toast.js';
import { TEAM, LB } from '../../config.js';
import { EmailField } from '../ui/Fields.jsx';

const LINKS = [
  ['Student login', '/student/login'], ['Faculty login', '/faculty/login'],
  ['Team panel', TEAM], ['Leaderboard panel', LB], ['Public leaderboard', '/leaderboard'],
];

export default function OverviewTab({ data, act }) {
  const [mailTo, setMailTo] = useState('');
  const { settings, mail, creds } = data;

  const copy = (text) => navigator.clipboard.writeText(text).then(() => toast('Copied')).catch(() => toast('Could not copy', 'error'));
  const sendTest = (event) => {
    event.preventDefault();
    api('/admin/mail/test', { method: 'POST', body: { to: mailTo } }).then((r) => toast(r.message)).catch(fail);
  };

  return (
    <div className="grid">
      <article className="card">
        <h3>Student registration</h3>
        <p>{settings.registrationOpen ? 'Open' : 'Closed'}</p>
        <button className="btn" onClick={() => act('/admin/settings/registration', 'PATCH', { open: !settings.registrationOpen }, settings.registrationOpen ? 'Registration closed' : 'Registration opened')}>
          {settings.registrationOpen ? 'Close' : 'Open'} for everyone
        </button>
      </article>

      <article className="card">
        <h3>Public leaderboard page</h3>
        <p>{settings.leaderboardPublic ? 'Visible to everyone (ranks only, no marks)' : 'Hidden (shows "Coming soon")'}</p>
        <button className="btn" onClick={() => act('/admin/settings/leaderboard', 'PATCH', { visible: !settings.leaderboardPublic }, settings.leaderboardPublic ? 'Leaderboard hidden' : 'Leaderboard is now public')}>
          {settings.leaderboardPublic ? 'Hide' : 'Show'} leaderboard
        </button>
      </article>

      <article className="card">
        <h3>Email</h3>
        <p>{mail.configured ? `Configured (${mail.mode === 'brevo-api' ? 'Brevo API' : 'Brevo SMTP'})` : 'Not configured. Set BREVO_API_KEY in backend/.env and restart.'}</p>
        <form onSubmit={sendTest}>
          <EmailField label="Send a test email to" value={mailTo} onChange={setMailTo} />
          <button className="btn-mini">Send test email</button>
        </form>
      </article>

      <article className="card">
        <h3>Team panel login</h3><p>{creds.team.id} / {creds.team.password}</p>
        <h3>Leaderboard panel login</h3><p>{creds.leaderboard.id} / {creds.leaderboard.password}</p>
      </article>

      <article className="card">
        <h3>Links (tap to copy)</h3>
        {LINKS.map(([label, path]) => (
          <p key={path}><a href="#copy" onClick={(e) => { e.preventDefault(); copy(window.location.origin + path); }}>{label}: {window.location.origin + path}</a></p>
        ))}
      </article>
    </div>
  );
}
