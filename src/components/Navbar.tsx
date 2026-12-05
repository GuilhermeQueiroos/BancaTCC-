import { Link } from 'react-router-dom';
import Badge from './Badge';
import Button from './Button';

interface NavbarProps {
  periodo: string;
  nomeUsuario: string;
  perfil: string;
  notificacoesNaoLidas: number;
  onAbrirDadosPessoais: () => void;
  onSair: () => void;
}

export default function Navbar({
  periodo,
  nomeUsuario,
  perfil,
  notificacoesNaoLidas,
  onAbrirDadosPessoais,
  onSair,
}: NavbarProps) {
  return (
    <nav className="navbar bg-white border-bottom px-4 justify-content-between d-print-none">
      <div className="d-flex align-items-center gap-2">
        <span className="text-muted">Período letivo</span>
        {periodo && <Badge variant="primary">{periodo}</Badge>}
      </div>

      <div className="d-flex align-items-center gap-3">
        <Link
          to="/notificacoes"
          className="btn btn-light position-relative"
          aria-label="Notificações"
        >
          <i className="bi bi-bell"></i>
          {notificacoesNaoLidas > 0 && (
            <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill text-bg-danger">
              {notificacoesNaoLidas}
            </span>
          )}
        </Link>
        <button
          type="button"
          className="btn btn-link text-decoration-none text-reset text-end lh-sm p-0"
          onClick={onAbrirDadosPessoais}
          title="Ver dados pessoais"
        >
          <div className="fw-semibold">{nomeUsuario}</div>
          <small className="text-muted">{perfil}</small>
        </button>
        <Button variant="primary" size="sm" onClick={onSair}>
          Sair
        </Button>
      </div>
    </nav>
  );
}
