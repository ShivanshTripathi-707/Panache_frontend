/** Public "Query" page: send a question to the student council, or ask the AI helper first. */
import { useEffect, useRef, useState } from 'react';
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

  .qp-tabs {
    display: flex;
    justify-content: center;
    gap: 6px;
    margin: 0 auto 26px;
    padding: 6px;
    width: fit-content;
    border-radius: 999px;
    background: rgba(15, 8, 25, 0.32);
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
    border: 1px solid rgba(255, 255, 255, 0.26);
    box-shadow: 0 12px 30px rgba(0, 0, 0, 0.32);
  }

  .qp-tabs button {
    border: 0;
    border-radius: 999px;
    padding: 11px 24px;
    font-family: inherit;
    font-weight: 700;
    font-size: 0.92rem;
    cursor: pointer;
    color: #ffffff;
    background: transparent;
    transition: all 0.25s ease;
  }

  .qp-tabs button:hover:not([aria-pressed="true"]) {
    background: rgba(255, 255, 255, 0.12);
  }

  .qp-tabs button[aria-pressed="true"] {
    background: linear-gradient(135deg, #ffd670 0%, #ff7a59 100%);
    color: #16071c;
    box-shadow: 0 6px 20px rgba(255, 138, 92, 0.45);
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

  .qp-log {
    height: 340px;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 8px 4px;
    margin-bottom: 14px;
  }

  .qp-msg {
    margin: 0;
    max-width: 82%;
    align-self: flex-start;
    padding: 13px 16px;
    border-radius: 18px 18px 18px 4px;
    background: rgba(15, 8, 25, 0.48);
    border: 1px solid rgba(255, 255, 255, 0.24);
    line-height: 1.55;
    font-size: 0.95rem;
  }

  .qp-msg.is-me {
    align-self: flex-end;
    border-radius: 18px 18px 4px 18px;
    background: linear-gradient(135deg, #ffd670 0%, #ff8e6e 100%);
    color: #16071c;
    font-weight: 700;
  }

  .qp-ideas {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 14px;
  }

  .qp-ideas button, .qp-link {
    width: auto;
    display: inline-block;
    border: 1px solid rgba(255, 214, 112, 0.48);
    border-radius: 999px;
    padding: 8px 15px;
    margin-top: 12px;
    background: rgba(15, 8, 25, 0.35);
    color: #ffe2a6;
    font-family: inherit;
    font-size: 0.86rem;
    font-weight: 600;
    cursor: pointer;
    box-shadow: none;
    transition: all 0.2s ease;
  }

  .qp-ideas button:hover, .qp-link:hover {
    background: rgba(255, 214, 112, 0.22);
    border-color: #ffd670;
    transform: translateY(-1px);
  }

  .qp-ask {
    display: flex;
    gap: 10px;
    align-items: center;
    padding: 0 !important;
    border: 0 !important;
    background: transparent !important;
    backdrop-filter: none !important;
    box-shadow: none !important;
  }

  .qp-ask input {
    margin: 0 !important;
    min-width: 0;
    flex: 1;
  }

  .qp-ask button {
    width: auto !important;
    margin: 0 !important;
    padding: 13px 22px !important;
  }

  .qp [hidden] {
    display: none;
  }
`;

const IDEAS = [
  'What is Panache S17?',
  'Which arena is for sports?',
  'What is happening in Pragati?',
];

function AskAI({ onEscalate }) {
  const [chat, setChat] = useState([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const log = useRef(null);

  useEffect(() => {
    if (log.current) {
      log.current.scrollTop = log.current.scrollHeight;
    }
  }, [chat, busy]);

  const ask = async (question) => {
    const content = question.trim();
    if (!content || busy) return;
    const next = [...chat, { role: 'user', content }];
    setChat(next);
    setText('');
    setError('');
    setBusy(true);
    try {
      const reply = await api('/public/chat', {
        method: 'POST',
        body: { messages: next.slice(-8) },
      });
      const answerText =
        typeof reply === 'string'
          ? reply
          : reply?.reply ||
            reply?.message ||
            'Thanks for asking! Check the Panache S17 schedule or message the council for details.';
      setChat([...next, { role: 'assistant', content: answerText }]);
    } catch (e) {
      setChat(chat);
      setText(content);
      setError(e.message || 'Unable to reach AI assistant right now.');
    }
    setBusy(false);
  };

  const lastQuestion = chat.filter((m) => m.role === 'user').at(-1)?.content;

  return (
    <div className="qp-card">
      <div className="qp-log" ref={log} aria-live="polite">
        <p className="qp-msg">
          Welcome to <strong>Panache S17</strong>! Ask me anything about events,
          venues, schedules, or rules.{' '}
          <em>
            (AI responses are for quick guidance—please verify official deadlines
            with the council.)
          </em>
        </p>
        {chat.map((m, i) => (
          <p key={i} className={'qp-msg ' + (m.role === 'user' ? 'is-me' : '')}>
            {m.content}
          </p>
        ))}
        {busy && <p className="qp-msg">Checking Panache S17 details...</p>}
      </div>

      {!chat.length && (
        <div className="qp-ideas">
          {IDEAS.map((q) => (
            <button key={q} type="button" onClick={() => ask(q)}>
              {q}
            </button>
          ))}
        </div>
      )}

      {error && <Alert title={error} />}

      <form
        className="qp-ask"
        onSubmit={(e) => {
          e.preventDefault();
          ask(text);
        }}
      >
        <input
          aria-label="Your question"
          placeholder="Ask about events, venues, passes, or rules..."
          maxLength={500}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button className="btn qp-btn" disabled={busy || !text.trim()}>
          Ask →
        </button>
      </form>

      {lastQuestion && (
        <button
          type="button"
          className="qp-link"
          onClick={() => onEscalate(lastQuestion)}
        >
          Need a formal answer? Forward this to the Student Council →
        </button>
      )}
    </div>
  );
}

const BLANK = { name: '', department: '', email: '', role: '', message: '', website: '' };

export default function Query() {
  const [tab, setTab] = useState('form');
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

  const sendToCouncil = (message) => {
    set('message')(message.slice(0, 2000));
    setDone('');
    setTab('form');
  };

  return (
    <div className="qp-wrap">
      <section className="page qp">
        <style>{CSS}</style>
        <header className="qp-intro">
          <h1>Need Help With Panache S17?</h1>
          <p>
            Get instant answers from our AI Fest Assistant, or message the Student
            Council directly for an official reply via email.
          </p>
          <div className="qp-tabs">
            {[
              ['form', '✉️ Message Council'],
              ['ai', '✦ AI Fest Assistant'],
            ].map(([id, label]) => (
              <button
                key={id}
                type="button"
                aria-pressed={tab === id}
                onClick={() => setTab(id)}
              >
                {label}
              </button>
            ))}
          </div>
        </header>

        <div hidden={tab !== 'ai'}>
          <AskAI onEscalate={sendToCouncil} />
        </div>

        <div hidden={tab !== 'form'}>
          {done ? (
            <div className="qp-card">
              <h2>Query Received</h2>
              <Alert type="ok" title={done} />
              <button className="btn qp-btn" onClick={() => setDone('')}>
                Submit Another Query
              </button>
            </div>
          ) : (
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
          )}
        </div>
      </section>
    </div>
  );
}
