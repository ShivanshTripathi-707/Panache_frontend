/**
 * Faculty: add many at once (build a list, then ONE Save), tick who may use the leaderboard panel
 * (with a clear success / failure message), resend the welcome email, delete.
 */
import { useEffect, useState } from 'react';
import { api } from '../../services/api.js';
import { toast, fail } from '../../utils/toast.js';
import { TextField, EmailField, PhoneField } from '../ui/Fields.jsx';
import Select from '../ui/Select.jsx';
import Alert from '../ui/Alert.jsx';

const BLANK = { name: '', email: '', phone: '', departmentId: '', password: '' };

const PERMISSIONS = [
  ['canAccessAttendancePanel', 'Attendance panel'],
  ['canAccessTeamPanel', 'Team panel'],
  ['canHandleReplacements', 'Approve / reject replacements'],
];

export default function FacultyTab({ data, act, reload }) {
  const [draft, setDraft] = useState(BLANK);
  const [staged, setStaged] = useState([]);
  const [failed, setFailed] = useState([]);
  const [access, setAccess] = useState(new Set());
  const [accessMessage, setAccessMessage] = useState(null);
  const [busy, setBusy] = useState(false);

  // keep the ticks in step with the server
  useEffect(() => {
    setAccess(new Set(data.faculties.filter((f) => f.canAccessLeaderboard).map((f) => f._id)));
  }, [data.faculties]);

  const set = (key) => (value) => setDraft((d) => ({ ...d, [key]: value }));
  const departmentName = (id) => data.departments.find((d) => d._id === id)?.name;

  const addToList = (event) => {
    event.preventDefault();
    if (staged.some((s) => s.email.toLowerCase() === draft.email.toLowerCase())) return toast('This email is already in the list.', 'error');
    setStaged([...staged, draft]);
    setDraft(BLANK);
  };

  const saveAll = async () => {
    setBusy(true);
    try {
      const result = await api('/admin/faculties/bulk', { method: 'POST', body: { faculties: staged } });
      toast(`${result.saved} faculty saved`);
      setFailed(result.failed);
      setStaged([]);
      reload();
    } catch (e) {
      setFailed(e.failed || []);
      fail(e);
    }
    setBusy(false);
  };

  const saveAccess = async () => {
    setAccessMessage(null);
    try {
      const result = await api('/admin/faculties/leaderboard-access', { method: 'PUT', body: { facultyIds: [...access] } });
      setAccessMessage({ type: 'ok', text: `Leaderboard access saved for ${result.count} faculty.` });
      toast('Leaderboard access saved');
      reload();
    } catch (e) {
      setAccessMessage({ type: 'error', text: e.message });
      fail(e);
    }
  };

  const toggle = (id) => setAccess((current) => {
    const next = new Set(current);
    next.has(id) ? next.delete(id) : next.add(id);
    return next;
  });

  return (
    <>
      <form className="card form form--wide" onSubmit={addToList}>
        <h3>Add faculty</h3>
        <p className="muted small">Add several to the list, then press Save once. Each saved faculty gets a welcome email.</p>
        <TextField label="Name" required value={draft.name} onChange={set('name')} />
        <EmailField label="College email ID" value={draft.email} onChange={set('email')} />
        <PhoneField value={draft.phone} onChange={set('phone')} />
        <Select label="Department" placeholder="Select a department" value={draft.departmentId} onChange={set('departmentId')} options={data.departments.map((d) => ({ value: d._id, label: d.name }))} />
        <TextField label="Password (the faculty will use this)" raw required minLength={6} value={draft.password} onChange={set('password')} />
        <button className="btn btn--alt">Add to list</button>
      </form>

      {!!staged.length && (
        <div className="card card--wide">
          <h3>To be saved ({staged.length})</h3>
          {staged.map((s, i) => (
            <p key={s.email}>{s.name} · {s.email} · {departmentName(s.departmentId)}{' '}
              <button className="btn-mini" onClick={() => setStaged(staged.filter((_, j) => j !== i))}>Remove</button></p>
          ))}
          <button className="btn" disabled={busy} onClick={saveAll}>{busy ? 'Saving…' : 'Save all faculty'}</button>
        </div>
      )}

      {!!failed.length && (
        <div className="card card--wide">
          <h3>Not saved</h3>
          {failed.map((f, i) => <Alert key={i} title={f.email ? `${f.email}: ${f.reason}` : f.reason} />)}
        </div>
      )}

      <h2>Faculty ({data.faculties.length})</h2>
      <div className="grid">
        {data.faculties.map((f) => (
          <article className="card" key={f._id}>
            <h3>{f.name}</h3>
            <p>{f.department?.name}</p>
            <p>{f.email} · {f.phone}</p>
            <span className="tag">{f.source === 'google_form' ? 'Google Form' : 'Manual'}</span>
            <label className="check">
              <input type="checkbox" checked={access.has(f._id)} onChange={() => toggle(f._id)} />
              Leaderboard access
            </label>
            <fieldset className="perms">
              <legend>Permissions</legend>
              {PERMISSIONS.map(([key, label]) => (
                <label className="check" key={key}>
                  <input type="checkbox" checked={Boolean(f.permissions?.[key])}
                    disabled={key === 'canHandleReplacements' && !f.permissions?.canAccessAttendancePanel}
                    onChange={(e) => act(`/admin/faculties/${f._id}/permissions`, 'PUT', { [key]: e.target.checked }, 'Permissions saved')} />
                  {label}
                </label>
              ))}
              {!f.permissions?.canAccessAttendancePanel && <small className="field__hint">Replacements need the attendance panel first.</small>}
            </fieldset>
            {f.loggedIn && <button className="btn-mini" onClick={() => confirm(`Log ${f.name} out of their device?`) && act(`/admin/faculties/${f._id}/clear-session`, 'POST', undefined, 'Session cleared')}>Clear login session</button>}
            <button className="btn-mini" onClick={() => api(`/admin/faculties/${f._id}/resend-welcome`, { method: 'POST' }).then((r) => toast(r.message)).catch(fail)}>Resend welcome email</button>
            <button className="btn-mini btn-mini--danger" onClick={() => confirm(`Delete ${f.name}?`) && act(`/admin/faculties/${f._id}`, 'DELETE')}>Delete</button>
          </article>
        ))}
      </div>

      <button className="btn" onClick={saveAccess}>Save leaderboard access</button>
      {accessMessage && <Alert type={accessMessage.type} title={accessMessage.text} />}
    </>
  );
}
