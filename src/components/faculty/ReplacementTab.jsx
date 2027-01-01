/** Ask for approval to swap one student for another, with a photo of the written reason. Shows each request's status. */
import { useEffect, useState } from 'react';
import { api } from '../../services/api.js';
import { toast, fail } from '../../utils/toast.js';
import { TextField, EmailField, PhoneField, DigitsField } from '../ui/Fields.jsx';
import Select from '../ui/Select.jsx';

const BLANK = { name: '', enrollment: '', email: '', erp: '', phone: '' };
const readFile = (file) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result);
  reader.onerror = reject;
  reader.readAsDataURL(file);
});

export default function ReplacementTab({ events }) {
  const [students, setStudents] = useState([]);
  const [requests, setRequests] = useState([]);
  const [pick, setPick] = useState('');          // "studentId:eventId"
  const [form, setForm] = useState(BLANK);
  const [proof, setProof] = useState('');
  const [busy, setBusy] = useState(false);
  const [round, setRound] = useState(0);         // resets the file input
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

  const loadRequests = () => api('/faculty/replacements').then(setRequests).catch(fail);
  useEffect(() => { loadRequests(); api('/faculty/students').then(setStudents).catch(fail); }, []);

  const choose = async (e) => {
    const file = e.target.files[0];
    setProof('');
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) {
      e.target.value = '';
      return toast('Choose a JPEG, PNG or WEBP image up to 5 MB.', 'error');
    }
    setProof(await readFile(file));
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!proof) return toast('Add the supporting image.', 'error');
    const [oldStudentId, eventId] = pick.split(':');
    setBusy(true);
    try {
      await api('/faculty/replacements', { method: 'POST', body: { oldStudentId, eventId, newStudent: form, proof } });
      toast('Request sent');
      setForm(BLANK); setPick(''); setProof(''); setRound((n) => n + 1);
      loadRequests();
    } catch (error) {
      fail(error);
    }
    setBusy(false);
  };

  const live = new Set(events.map((ev) => ev._id));
  const options = students.flatMap((s) => s.registrations.filter((r) => live.has(r.eventId))
    .map((r) => ({ value: `${s._id}:${r.eventId}`, label: `${s.name} · ${s.erp} · ${r.eventName}` })));

  return (
    <>
      <form className="card form form--wide" onSubmit={submit}>
        <h3>Request a replacement</h3>
        <Select label="Student to replace" placeholder="Select student and event" value={pick} onChange={setPick} options={options} />
        <Select label="Replacement from your students (optional)" required={false} placeholder="Or type a new student below" value=""
          onChange={(id) => { const s = students.find((x) => x._id === id); if (s) setForm({ name: s.name, enrollment: s.enrollment, email: s.email, erp: s.erp, phone: s.phone }); }}
          options={students.map((s) => ({ value: s._id, label: `${s.name} · ${s.erp}` }))} />
        <TextField label="Name" required value={form.name} onChange={set('name')} />
        <TextField label="Enrollment number" required value={form.enrollment} onChange={set('enrollment')} />
        <EmailField label="College email ID" value={form.email} onChange={set('email')} />
        <DigitsField label="ERP number" value={form.erp} onChange={set('erp')} />
        <PhoneField value={form.phone} onChange={set('phone')} />
        <label className="field">
          <span>Image of the written reason (max 5 MB)</span>
          <input key={round} className="input" type="file" accept="image/jpeg,image/png,image/webp" required onChange={choose} />
        </label>
        <button className="btn" disabled={busy}>{busy ? 'Sending…' : 'Send request'}</button>
      </form>

      <h2>Your requests</h2>
      {!requests.length && <p className="muted">No requests yet.</p>}
      <div className="grid">
        {requests.map((r) => (
          <article className="card" key={r._id}>
            <span className={`tag ${r.status === 'REJECTED' ? 'tag--bad' : ''}`}>{r.status}</span>
            <h3>{r.eventName}</h3>
            <p>{r.oldStudent.name} → {r.newStudentData.name}</p>
            {r.rejectionReason && <p>Reason: {r.rejectionReason}</p>}
          </article>
        ))}
      </div>
    </>
  );
}
