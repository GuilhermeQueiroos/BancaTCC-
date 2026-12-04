import type { ChangeEvent } from 'react';

export interface OpcaoSelect {
  value: string;
  label: string;
}

interface SelectProps {
  label: string;
  name: string;
  value: string;
  onChange: (evento: ChangeEvent<HTMLSelectElement>) => void;
  options: OpcaoSelect[];
  placeholder?: string;
  error?: string;
  disabled?: boolean;
}

export default function Select({
  label,
  name,
  value,
  onChange,
  options,
  placeholder,
  error,
  disabled = false,
}: SelectProps) {
  const errorClass = error ? 'is-invalid' : '';

  return (
    <div className="mb-3">
      <label htmlFor={name} className="form-label">
        {label}
      </label>
      <select
        id={name}
        name={name}
        className={`form-select ${errorClass}`}
        value={value}
        onChange={onChange}
        disabled={disabled}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((opcao) => (
          <option key={opcao.value} value={opcao.value}>
            {opcao.label}
          </option>
        ))}
      </select>
      {error && <div className="invalid-feedback">{error}</div>}
    </div>
  );
}
