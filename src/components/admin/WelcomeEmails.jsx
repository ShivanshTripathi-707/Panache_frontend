/** Send welcome emails to students in batches; students already emailed are skipped. */
import { useEffect, useState } from 'react';
import { api } from '../../services/api.js';
import { fail } from '../../utils/toast.js';
import Alert from '../ui/Alert.jsx';

const SIZES = [10, 25, 50];

export default function WelcomeEmails() {
  const [state, setState] = useState(null);
  const [count, setCount] = useState('25');
  const [busy, setBusy] = useState(false);
  const run = state?.run;
  const sending = run && !run.done;

  const load = () => api('/admin/students/welcome-emails').then(setState).catch(fail);
  useEffect(() => { load(); }, []);
  useEffect(() => {
    if (!sending) return undefined;
    const timer = setInterval(load, 2000);
    return () => clearInterval(timer);
  }, [sending]);

  const send = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      const result = await api('/admin/students/welcome-emails', { method: 'POST', body: { count: Number(count) } });
      setState((s) => ({ ...s, run: result.run }));
      await load();
    } catch (e) {
      fail(e);
      load();
    }
    setBusy(false);
  };

  return (
    <form className="card form form--wide" onSubmit={send}>
      <h3>Student welcome emails</h3>
      <p>{state ? `${state.sent} sent · ${state.remaining} not yet emailed` : 'Loading…'}</p>
      <div className="tabs tabs--plain">
        {SIZES.map((n) => <button type="button" key={n} className={`tab ${count === String(n) ? 'is-active' : ''}`} onClick={() => setCount(String(n))}>{n}</button>)}
      </div>
      <label className="field">
        <span>Number of students in this batch (1 to 500)</span>
        <input className="input" type="number" min={1} max={500} required value={count} onChange={(e) => setCount(e.target.value)} />
      </label>
      <button className="btn" disabled={busy || sending || !state?.remaining}>{sending ? 'Sending…' : 'Send welcome emails'}</button>
      {run && (
        <Alert type={run.failed ? 'warn' : 'ok'}
          title={`${run.done ? '' : `Sending ${run.sent + run.failed} of ${run.total}. `}Sent: ${run.sent} | Failed: ${run.failed} | Remaining: ${state.remaining}`}>
          {run.error && `Last error: ${run.error}`}
        </Alert>
      )}
    </form>
  );
}
