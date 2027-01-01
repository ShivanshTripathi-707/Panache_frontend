/**
 * Controlled dropdown that always starts on a placeholder ("Select a category").
 * options: ['Panache', ...]  or  [{ value, label }, ...]
 */
export default function Select({ label, value, onChange, options, placeholder = 'Select', required = true, ...rest }) {
  return (
    <label className="field">
      {label && <span>{label}</span>}
      <select className="select" value={value} required={required} onChange={(e) => onChange(e.target.value)} {...rest}>
        <option value="">{placeholder}</option>
        {options.map((o) => {
          const option = typeof o === 'string' ? { value: o, label: o } : o;
          return <option key={option.value} value={option.value}>{option.label}</option>;
        })}
      </select>
    </label>
  );
}
