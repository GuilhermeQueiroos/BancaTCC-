import Badge from './Badge';
import Modal from './Modal';

export interface LinhaDeDado {
  rotulo: string;
  valor: string;
  icone: string;
}

interface DadosPessoaisProps {
  show: boolean;
  nome: string;
  perfil: string;
  linhas: LinhaDeDado[];
  onClose: () => void;
}

const iniciaisDoNome = (nome: string): string =>
  nome
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0].toUpperCase())
    .join('');

export default function DadosPessoais({ show, nome, perfil, linhas, onClose }: DadosPessoaisProps) {
  return (
    <Modal show={show} title="Dados pessoais" onClose={onClose}>
      <div className="text-center mb-4">
        <div
          className="rounded-circle bg-primary text-white d-inline-flex align-items-center justify-content-center fs-3 fw-bold mb-3"
          style={{ width: 80, height: 80 }}
        >
          {iniciaisDoNome(nome)}
        </div>
        <h5 className="mb-2">{nome}</h5>
        <Badge variant="primary">{perfil}</Badge>
      </div>

      <ul className="list-group list-group-flush">
        {linhas.map((linha) => (
          <li key={linha.rotulo} className="list-group-item d-flex align-items-center gap-3 px-0">
            <span
              className="rounded-circle bg-primary-subtle text-primary d-flex align-items-center justify-content-center flex-shrink-0"
              style={{ width: 40, height: 40 }}
            >
              <i className={`bi ${linha.icone}`}></i>
            </span>
            <div>
              <small className="text-muted d-block">{linha.rotulo}</small>
              <span className="fw-semibold">{linha.valor}</span>
            </div>
          </li>
        ))}
      </ul>
    </Modal>
  );
}
