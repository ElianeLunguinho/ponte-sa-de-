export function FormInput({ label, type = "text", name, value, onChange, required }) {
  return <label className="field"><span>{label}</span><input type={type} name={name} value={value} onChange={onChange} required={required} /></label>;
}

export function FormSelect({ label, name, value, onChange, options }) {
  return <label className="field"><span>{label}</span><select name={name} value={value} onChange={onChange}>{options.map((option) => <option key={option}>{option}</option>)}</select></label>;
}
