/** Public "Query" page: anyone can send a question to the student council. */
import { useEffect, useState } from 'react';
import { api } from '../services/api.js';
import { TextField, EmailField, TextArea } from '../components/ui/Fields.jsx';
import Select from '../components/ui/Select.jsx';
import Alert from '../components/ui/Alert.jsx';

const CSS = `
  @import url('https://googleapis.com');

  .qp-wrap {
    min-height: 100vh;
    width: 100%;
    background:
      linear-gradient(180deg, rgba(14, 7, 22, 0.22) 0%, rgba(18, 9, 28, 0.38) 60%, rgba(11, 5, 18, 0.58) 100%),
      url('/panache_bg.jpeg') center / cover fixed no-repeat,
      radial-gradient(circle at top, #2b124c 0%, #12071f 65%, #090311 100%);
  }

  .qp {
    max-width: 760px;
    margin: 0 auto;
    padding: 46px 20px 80px;
    color: #ffffff;
    font-family: "Plus Jakarta Sans", system-ui, -apple-system, sans-serif;
    -webkit-font-smoothing: antialiased;
  }

  .qp-intro {
    text-align: center;
    margin-bottom: 28px;
  }

  .qp-intro::before {
    content: "✦ PANACHE S17 • STUDENT CONCIERGE";
    display: inline-block;
    padding: 6px 16px;
    margin-bottom: 14px;
    border-radius: 999px;
    font-size: 0.74rem;
    font-weight: 800;
    letter-spacing: 0.14em;
    color: #ffe3a3;
    background: rgba(15, 8, 25, 0.35);
    border: 1px solid rgba(255, 214, 112, 0.42);
    backdrop-filter: blur(6px);
    -webkit-backdrop-filter: blur(6px);
  }

  .qp h1, .qp-intro h1 {
    font-family: "Space Grotesk", "Plus Jakarta Sans", sans-serif;
    font-size: clamp(2.1rem, 5vw, 3.1rem);
    font-weight: 800;
    line-height: 1.12;
    letter-spacing: -0.03em;
    margin: 0 auto 12px;
    color: #ffffff;
    text-shadow: 0 4px 22px rgba(0, 0, 0, 0.72);
  }

  .qp > p, .qp-intro p {
    text-align: center;
    color: rgba(255, 255, 255, 0.94);
    font-size: 1.02rem;
    font-weight: 500;
    line-height: 1.6;
    margin: 0 auto 24px;
    max-width: 540px;
    text-shadow: 0 2px 14px rgba(0, 0, 0, 0.85);
  }

  .qp-card, .qp form {
    background: rgba(255, 255, 255, 0.06) !important;
    backdrop-filter: blur(4px) !important;
    -webkit-backdrop-filter: blur(4px) !important;
    border: 1px solid rgba(255, 255, 255, 0.28);
    border-top: 1px solid rgba(255, 224, 158, 0.55);
    border-radius: 26px;
    padding: 34px;
    box-shadow:
      0 24px 60px rgba(0, 0, 0, 0.38),
      inset 0 1px 0 rgba(255, 255, 255, 0.28);
  }

  .qp-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
    gap: 18px;
  }

  .qp label, .qp .field__label {
    display: block;
    font-size: 0.78rem;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: #ffe2a6;
    margin-bottom: 8px;
    text-shadow: 0 2px 10px rgba(0, 0, 0, 0.85);
  }

  .qp input:not([type="radio"]):not([type="checkbox"]),
  .qp select,
  .qp textarea {
    width: 100%;
    padding: 13px 16px;
    border-radius: 14px;
    border: 1px solid rgba(255, 255, 255, 0.28);
    background: rgba(15, 8, 25, 0.25) !important;
    color: #ffffff;
    font-size: 0.96rem;
    font-weight: 500;
    font-family: inherit;
    outline: none;
    margin-bottom: 16px;
    transition: border-color 0.2s ease, background 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease;
  }

  .qp input::placeholder, .qp textarea::placeholder {
    color: rgba(255, 255, 255, 0.65);
  }

  .qp input:focus, .qp select:focus, .qp textarea:focus {
    border-color: #ffd670;
    background: rgba(15, 8, 25, 0.45) !important;
    box-shadow: 0 0 0 4px rgba(255, 214, 112, 0.22);
    transform: translateY(-1px);
  }

  .qp select option {
    background: #180b26;
    color: #ffffff;
  }

  .qp-roles {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px;
    margin: 12px 0 24px;
    font-size: 0.82rem;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: #ffe2a6;
    text-shadow: 0 2px 10px rgba(0, 0, 0, 0.85);
  }

  .qp-roles label {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    margin: 0;
    padding: 10px 20px;
    border-radius: 999px;
    text-transform: none;
    letter-spacing: 0.01em;
    font-size: 0.94rem;
    font-weight: 600;
    border: 1px solid rgba(255, 255, 255, 0.3);
    background: rgba(15, 8, 25, 0.25);
    color: #ffffff;
    cursor: pointer;
    transition: all 0.22s ease;
  }

  .qp-roles label:hover {
    border-color: rgba(255, 214, 112, 0.65);
    background: rgba(255, 214, 112, 0.14);
  }

  .qp-roles label.is-on {
    border-color: #ffd670;
    background: linear-gradient(135deg, rgba(255, 214, 112, 0.3), rgba(255, 115, 155, 0.26));
    color: #fff5d6;
    box-shadow: 0 4px 18px rgba(255, 190, 107, 0.28);
  }

  .qp-roles input[type="radio"] {
    accent-color: #ffd670;
    margin: 0;
  }

  .qp .trap {
    position: absolute;
    left: -9999px;
  }

  .qp form button,
  .qp .qp-btn {
    display: block;
    width: 100%;
    border: 0;
    border-radius: 15px;
    padding: 16px 28px;
    margin-top: 10px;
    background: linear-gradient(135deg, #ffd670 0%, #ff758c 52%, #a855f7 100%);
    color: #14061a;
    font-family: inherit;
    font-size: 1.02rem;
    font-weight: 800;
    letter-spacing: 0.03em;
    cursor: pointer;
    box-shadow: 0 14px 32px rgba(255, 117, 140, 0.42);
    transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.22s ease, filter 0.22s ease;
  }

  .qp form button:hover:not(:disabled),
  .qp .qp-btn:hover:not(:disabled) {
    transform: translateY(-2px);
    filter: brightness(1.06);
    box-shadow: 0 18px 40px rgba(255, 117, 140, 0.62);
  }

  .qp form button:disabled,
  .qp .qp-btn:disabled {
    opacity: 0.55;
    cursor: default;
  }
`;

const BLANK = { name: '', department: '', email: '', role: '', message: '', website: '' };

export default function Query() {
  const [form, setForm] = useState(BLANK);
  const [departments, setDepartments] = useState([]);
  const [error, setError] = useState();
  const [done, setDone] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api('/departments').then(setDepartments).catch(() => {});
  }, []);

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
      <div className="qp-wrap">
        <section className="page qp">
          <style>{CSS}</style>
          <div className="qp-card">
            <h2>Query Received</h2>
            <Alert type="ok" title={done} />
            <button className="btn qp-btn" onClick={() => setDone('')}>
              Submit Another Query
            </button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="qp-wrap">
      <section className="page qp">
        <style>{CSS}</style>
        <header className="qp-intro">
          <h1>Need Help With Panache S17?</h1>
          <p>
            Have a question or concern? Message the Student Council directly and
            receive an official reply on your college email.
          </p>
        </header>

        <form className="qp-card" onSubmit={submit}>
          <div className="qp-grid">
            <TextField
              label="Full Name"
              placeholder="Enter your full name"
              required
              maxLength={100}
              value={form.name}
              onChange={set('name')}
            />
            <EmailField
              label="Official College Email"
              placeholder="you@college.edu"
              required
              value={form.email}
              onChange={set('email')}
            />
          </div>

          <Select
            label="Concerned Committee / Department"
            placeholder="Choose a committee"
            value={form.department}
            onChange={set('department')}
            options={departments}
          />

          <div className="qp-roles" role="radiogroup" aria-label="Role">
            <span>Submitting As</span>
            {['Faculty', 'Student'].map((role) => (
              <label key={role} className={form.role === role ? 'is-on' : ''}>
                <input
                  type="radio"
                  name="role"
                  required
                  checked={form.role === role}
                  onChange={() => set('role')(role)}
                />
                {role}
              </label>
            ))}
          </div>

          <TextArea
            label="How Can We Assist You?"
            required
            rows={6}
            maxLength={2000}
            placeholder="Share event details, registration ID, or your specific question..."
            value={form.message}
            onChange={set('message')}
          />

          {/* hidden spam trap: people never see it, bots fill it */}
          <input
            className="trap"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            value={form.website}
            onChange={(e) => set('website')(e.target.value)}
          />

          {error && <Alert title={error.message} />}
          <button className="btn qp-btn" disabled={busy}>
            {busy ? 'Sending to Council...' : 'Send to Student Council →'}
          </button>
        </form>
      </section>
    </div>
  );
}
