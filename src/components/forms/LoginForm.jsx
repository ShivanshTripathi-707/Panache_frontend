/**
 * One login form for every panel.
 *   fields: [{ name: 'email', label: 'College email ID', kind: 'email' | 'password' | 'text' }]
 *   path:   backend route, e.g. '/faculty/login'
 * Shows the exact failure message from the server and how many attempts are left.
 */
import { useState } from 'react';
import { api } from '../../services/api.js';
import { EmailField, TextField } from '../ui/Fields.jsx';
import Alert from '../ui/Alert.jsx';

export default function LoginForm({ title, fields, path, onDone }) {
  const [values, setValues] = useState({});
  const [error, setError] = useState();
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError();

    // Read straight from the form: browser autofill / password managers do not always fire onChange
    const body = { ...values, ...Object.fromEntries(new FormData(event.target)) };
    try {
      onDone(await api(path, { method: 'POST', body }));
    } catch (e) {
      setError(e);
    }
    setBusy(false);
  };

  const set = (name) => (value) => setValues((v) => ({ ...v, [name]: value }));

  return (
    <form className="card form" onSubmit={submit}>
      <h2>{title}</h2>

      {fields.map((f) =>
        f.kind === 'email' ? (
          <EmailField key={f.name} name={f.name} label={f.label} value={values[f.name] || ''} onChange={set(f.name)} />
        ) : (
          <TextField
            key={f.name} name={f.name} label={f.label} raw required autoComplete="off"
            type={f.kind === 'password' ? 'password' : 'text'} value={values[f.name] || ''} onChange={set(f.name)}
          />
        ),
      )}

      {error && (
        <Alert title={error.message}>
          {error.lockedUntil
            ? `Try again after ${new Date(error.lockedUntil).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.`
            : error.remainingAttempts !== undefined && `${error.remainingAttempts} of 3 attempts left.`}
        </Alert>
      )}

      <button className="btn" disabled={busy}>{busy ? 'Please wait…' : 'Login'}</button>
    </form>
  );
}
