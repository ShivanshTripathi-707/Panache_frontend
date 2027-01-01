/** Public "Query" page: anyone can send a question to the student council. */
import { useEffect, useState } from 'react';
import { api } from '../services/api.js';
import { TextField, EmailField, TextArea } from '../components/ui/Fields.jsx';
import Select from '../components/ui/Select.jsx';
import Alert from '../components/ui/Alert.jsx';

const BLANK = { name: '', department: '', email: '', role: '', message: '', website: '' };

export default function Query() {
  const [form, setForm] = useState(BLANK);
  const [departments, setDepartments] = useState([]);
  const [error, setError] = useState();
  const [done, setDone] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => { api('/departments').then(setDepartments).catch(() => {}); }, []);

  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError();
    try {
      const result = await api('/public/queries', { method: 'POST', body: form });
      setDone(result.message);
      setForm(BLANK);
    } catch (e) {
      setError(e);
    }
    setBusy(false);
  };

  if (done) {
    return (
      <section className="page page--center">
        <div className="card form">
          <h2>Thank you</h2>
          <Alert type="ok" title={done} />
          <button className="btn" onClick={() => setDone('')}>Submit another query</button>
        </div>
      </section>
    );
  }

  return (
    <section className="page page--center">
      <form className="card form form--wide" onSubmit={submit}>
        <h1>Query</h1>
        <p className="muted">Have a question or a problem? Fill this form and the student council will reply on your email ID.</p>

        <TextField label="Name" required maxLength={100} value={form.name} onChange={set('name')} />
        <Select label="Department" placeholder="Select your department" value={form.department} onChange={set('department')} options={departments.map((d) => d.name)} />
        <EmailField label="College email ID" value={form.email} onChange={set('email')} />

        <div className="segmented" role="radiogroup" aria-label="Role">
          <span className="muted">Role</span>
          {['Faculty', 'Student'].map((role) => (
            <label key={role} className={`check ${form.role === role ? 'is-on' : ''}`}>
              <input type="radio" name="role" required checked={form.role === role} onChange={() => set('role')(role)} />
              {role}
            </label>
          ))}
        </div>

        <TextArea label="Your query" required rows={6} maxLength={2000} placeholder="Write your query here…" value={form.message} onChange={set('message')} hint={`${form.message.length} / 2000`} />

        {/* hidden spam trap: people never see it, bots fill it */}
        <input className="trap" tabIndex={-1} autoComplete="off" aria-hidden="true" value={form.website} onChange={(e) => set('website')(e.target.value)} />

        {error && <Alert title={error.message} />}
        <button className="btn" disabled={busy}>{busy ? 'Sending…' : 'Submit query'}</button>
      </form>
    </section>
  );
}
