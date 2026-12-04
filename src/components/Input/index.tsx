interface InputProps {
    id: string;
    label: string;
    type: "text" | "email" | "password" | "number" | "date";
    value: string;
    onChange: (valor: string) => void;
    name?: string;
    placeholder?: string;
    autoComplete?: string;
    disabled?: boolean;
    error?: string;
    size?: "lg";
}

export const Input = ({
    id,
    label,
    type,
    value,
    onChange,
    name = id,
    placeholder = "",
    autoComplete,
    disabled = false,
    error,
    size,
}: InputProps) => {
    const classeTamanho = size ? `form-control-${size}` : "";
    const classeErro = error ? "is-invalid" : "";

    return (
        <div className="mb-3">
            <label htmlFor={id} className="form-label">
                {label}
            </label>
            <input
                id={id}
                name={name}
                type={type}
                className={`form-control ${classeTamanho} ${classeErro}`}
                value={value}
                placeholder={placeholder}
                autoComplete={autoComplete}
                disabled={disabled}
                onChange={(evento) => onChange(evento.target.value)}
            />
            {error && <div className="invalid-feedback">{error}</div>}
        </div>
    );
};
