/**
 * Form fields. Every field calls onChange(newValue) with a plain string.
 * EmailField / PhoneField / DigitsField block wrong input while typing, and the browser also checks it on submit.
 */
import { onlyDigits } from '../../utils/inputs.js';

/** Label + control + optional hint. */
function Field({ label, hint, children }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {hint && <small className="field__hint">{hint}</small>}
    </label>
  );
}

/** UPPERCASE while typing, without the cursor jumping. */
const upper = (e) => {
  const { selectionStart, selectionEnd } = e.target;
  e.target.value = e.target.value.toUpperCase();
  try { e.target.setSelectionRange(selectionStart, selectionEnd); } catch { /* input type without a cursor */ }
  return e.target.value;
};

/** `raw` keeps the text as typed (logins, passwords). */
export function TextField({ label, value, onChange, hint, raw = false, ...rest }) {
  const asTyped = raw || ['password', 'search', 'datetime-local', 'number', 'url'].includes(rest.type);
  return (
    <Field label={label} hint={hint}>
      <input className="input" value={value} onChange={(e) => onChange(asTyped ? e.target.value : upper(e))} {...rest} />
    </Field>
  );
}

/** Must contain @ and a dot after it. */
export function EmailField({ label = 'Email', value, onChange, hint, ...rest }) {
  return (
    <Field label={label} hint={hint}>
      <input
        className="input" type="email" inputMode="email" autoComplete="off" required
        pattern="[^\s@]+@[^\s@]+\.[^\s@]{2,}" title="Enter a valid email address (it must contain @)"
        value={value} onChange={(e) => onChange(e.target.value.replace(/\s/g, ''))} {...rest}
      />
    </Field>
  );
}

/** Exactly 10 digits, numbers only. */
export function PhoneField({ label = 'Phone number', value, onChange, hint, ...rest }) {
  return (
    <Field label={label} hint={hint}>
      <input
        className="input" inputMode="numeric" autoComplete="off" required
        maxLength={10} minLength={10} pattern="[0-9]{10}" title="Enter exactly 10 digits (numbers only)"
        value={value} onChange={(e) => onChange(onlyDigits(e.target.value, 10))} {...rest}
      />
    </Field>
  );
}

/** Numbers only (ERP). */
export function DigitsField({ label, value, onChange, hint, max = 20, ...rest }) {
  return (
    <Field label={label} hint={hint}>
      <input
        className="input" inputMode="numeric" autoComplete="off" required
        maxLength={max} pattern="[0-9]+" title="Numbers only"
        value={value} onChange={(e) => onChange(onlyDigits(e.target.value, max))} {...rest}
      />
    </Field>
  );
}

export function TextArea({ label, value, onChange, hint, ...rest }) {
  return (
    <Field label={label} hint={hint}>
      <textarea className="textarea" value={value} onChange={(e) => onChange(upper(e))} {...rest} />
    </Field>
  );
}
