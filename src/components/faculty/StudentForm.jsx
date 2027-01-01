/**
 * One student's details. Two ways to save:
 *   "Add to list"            -> keeps it in the browser list (localStorage) so you can add more, then submit all together
 *   "Submit this student now" -> saves this single student right away
 * onStage(values) and onSubmitNow(values) return true when the student was accepted (the form then clears).
 */
import { useRef, useState } from 'react';
import { TextField, EmailField, PhoneField, DigitsField } from '../ui/Fields.jsx';
import Alert from '../ui/Alert.jsx';

const BLANK = { name: '', enrollment: '', email: '', erp: '', phone: '' };

export default function StudentForm({ remaining, busy, problems, onStage, onSubmitNow }) {
  const [values, setValues] = useState(BLANK);
  const formRef = useRef();
  const set = (key) => (value) => setValues((v) => ({ ...v, [key]: value }));

  const cleaned = () => ({ ...values, name: values.name.trim().toUpperCase(), enrollment: values.enrollment.trim().toUpperCase(), email: values.email.trim().toLowerCase() });

  const addToList = () => {
    if (!formRef.current.reportValidity()) return;   // shows the browser's message for the first wrong field
    if (onStage(cleaned())) setValues(BLANK);
  };

  const submitNow = async (event) => {
    event.preventDefault();
    if (await onSubmitNow(cleaned())) setValues(BLANK);
  };

  const problem = problems[values.erp];

  return (
    <form ref={formRef} className="form form--wide" onSubmit={submitNow}>
      <h3>Add a student <span className="muted small">({remaining} seat{remaining === 1 ? '' : 's'} left)</span></h3>
      <TextField label="Name" required minLength={2} maxLength={100} value={values.name} onChange={set('name')} />
      <TextField label="Enrollment number" required pattern="[A-Za-z0-9/\-]{3,30}" title="Letters and numbers only (e.g. 25TEC2CS741)" value={values.enrollment} onChange={set('enrollment')} />
      <EmailField label="College email ID" value={values.email} onChange={set('email')} />
      <DigitsField label="ERP number" value={values.erp} onChange={set('erp')} hint="Numbers only" />
      <PhoneField label="Phone number" value={values.phone} onChange={set('phone')} hint="Exactly 10 digits" />

      {problem && <Alert title={problem} />}

      <div className="row">
        <button type="button" className="btn btn--alt" disabled={busy || remaining <= 0} onClick={addToList}>Add to list</button>
        <button className="btn" disabled={busy}>{busy ? 'Saving…' : 'Submit this student now'}</button>
      </div>
    </form>
  );
}
