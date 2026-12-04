import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface EstadoVazioProps {
  icone: string;
  titulo: string;
  texto: string;
  acao?: { rotulo: string; caminho: string };
  children?: ReactNode;
}

export default function EstadoVazio({ icone, titulo, texto, acao, children }: EstadoVazioProps) {
  return (
    <div className="card shadow-sm">
      <div className="card-body text-center py-5 px-4">
        <div
          className="rounded-circle bg-primary-subtle text-primary d-inline-flex align-items-center justify-content-center mb-3"
          style={{ width: 80, height: 80 }}
        >
          <i className={`bi ${icone} fs-1`}></i>
        </div>
        <h4 className="mb-2">{titulo}</h4>
        <p className="text-muted mx-auto mb-4" style={{ maxWidth: 460 }}>
          {texto}
        </p>
        {children}
        {acao && (
          <Link to={acao.caminho} className="btn btn-primary">
            {acao.rotulo}
            <i className="bi bi-arrow-right ms-2"></i>
          </Link>
        )}
      </div>
    </div>
  );
}
