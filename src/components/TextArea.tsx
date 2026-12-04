import type { ChangeEvent } from 'react';

interface TextAreaProps {
  label: string;
  name: string;
  value: string;
  onChange: (evento: ChangeEvent<HTMLTextAreaElement>) => void;
  rows?: number;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
}

export default function TextArea({
  label,
  name,
  value,
  onChange,
  rows = 3,
  placeholder = '',
  error,
  disabled = false,
}: TextAreaProps) {
  const errorClass = error ? 'is-invalid' : '';

  return (
    <div className="mb-3">
      <label htmlFor={name} className="form-label">
        {label}
      </label>
      <textarea
        id={name}
        name={name}
        className={`form-control ${errorClass}`}
        rows={rows}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
      />
      {error && <div className="invalid-feedback">{error}</div>}
    </div>
  );
}
