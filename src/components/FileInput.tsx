import { useState, type ChangeEvent, type DragEvent } from 'react';

interface FileInputProps {
  label: string;
  accept: string;
  onChange: (arquivo: File | null) => void;
  arquivo: File | null;
  error?: string;
  disabled?: boolean;
  progresso?: number | null;
}

export default function FileInput({
  label,
  accept,
  onChange,
  arquivo,
  error,
  disabled = false,
  progresso = null,
}: FileInputProps) {
  const [arrastando, setArrastando] = useState(false);

  const handleSelecao = (evento: ChangeEvent<HTMLInputElement>) => {
    onChange(evento.target.files?.item(0) ?? null);
  };

  const handleArrastar = (evento: DragEvent<HTMLDivElement>) => {
    evento.preventDefault();
    setArrastando(!disabled);
  };

  const handleSoltar = (evento: DragEvent<HTMLDivElement>) => {
    evento.preventDefault();
    setArrastando(false);

    if (!disabled) {
      onChange(evento.dataTransfer.files.item(0));
    }
  };

  const errorClass = error ? 'is-invalid' : '';

  return (
    <div className="mb-3">
      <span className="form-label d-block">{label}</span>
      <div
        className={`border border-2 rounded p-4 text-center ${arrastando ? 'border-primary bg-primary-subtle' : 'bg-body-tertiary'}`}
        style={{ borderStyle: 'dashed' }}
        onDragOver={handleArrastar}
        onDragLeave={() => setArrastando(false)}
        onDrop={handleSoltar}
      >
        <i className="bi bi-cloud-arrow-up fs-1 text-primary"></i>
        <p className="mb-3">
          {arquivo ? (
            <strong>{arquivo.name}</strong>
          ) : (
            'Arraste o arquivo PDF aqui ou escolha no computador'
          )}
        </p>
        <input
          type="file"
          className={`form-control ${errorClass}`}
          accept={accept}
          onChange={handleSelecao}
          disabled={disabled}
          aria-label={label}
        />
        {error && <div className="invalid-feedback d-block">{error}</div>}
        {progresso !== null && (
          <div
            className="progress mt-3"
            role="progressbar"
            aria-valuenow={progresso}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div className="progress-bar" style={{ width: `${progresso}%` }}>
              {progresso}%
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
