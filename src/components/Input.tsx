import type { ChangeEvent } from 'react';

interface InputProps {
  label: string;
  type: 'text' | 'email' | 'password' | 'number' | 'date' | 'time';
  name: string;
  value: string;
  onChange: (evento: ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  autoComplete?: string;
  disabled?: boolean;
  error?: string;
  size?: 'lg';
}

export default function Input({
  label,
  type,
  name,
  value,
  onChange,
  placeholder = '',
  autoComplete,
  disabled = false,
  error,
  size,
}: InputProps) {
  const sizeClass = size ? `form-control-${size}` : '';
  const errorClass = error ? 'is-invalid' : '';

  return (
    <div className="mb-3">
      <label htmlFor={name} className="form-label">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        className={`form-control ${sizeClass} ${errorClass}`}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        disabled={disabled}
      />
      {error && <div className="invalid-feedback">{error}</div>}
    </div>
  );
}
