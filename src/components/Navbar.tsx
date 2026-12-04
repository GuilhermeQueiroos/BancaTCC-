import { Link } from 'react-router-dom';
import Badge from './Badge';
import Button from './Button';

interface NavbarProps {
  periodo: string;
  nomeUsuario: string;
  perfil: string;
  notificacoesNaoLidas: number;
  onSair: () => void;
}

export default function Navbar({
  periodo,
  nomeUsuario,
  perfil,
  notificacoesNaoLidas,
  onSair,
}: NavbarProps) {
  return (
    <nav className="navbar bg-white border-bottom px-4 justify-content-between">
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
        <div className="text-end lh-sm">
          <div className="fw-semibold">{nomeUsuario}</div>
          <small className="text-muted">{perfil}</small>
        </div>
        <Button variant="outline-secondary" size="sm" onClick={onSair}>
          Sair
        </Button>
      </div>
    </nav>
  );
}
