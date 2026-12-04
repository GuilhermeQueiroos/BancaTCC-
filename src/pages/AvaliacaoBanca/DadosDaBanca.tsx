import Button from '../../components/Button';
import Card from '../../components/Card';

export interface MembroDaComposicao {
  id: number;
  nome: string;
  papel: string;
}

interface DadosDaBancaProps {
  nomeAluno: string;
  tituloDoTcc: string;
  nomeDoArquivo: string;
  dataHora: string;
  local: string;
  membros: MembroDaComposicao[];
}

export default function DadosDaBanca({
  nomeAluno,
  tituloDoTcc,
  nomeDoArquivo,
  dataHora,
  local,
  membros,
}: DadosDaBancaProps) {
  return (
    <Card title="Dados da banca">
      <dl className="mb-4">
        <dt className="fw-normal text-muted">Aluno</dt>
        <dd>{nomeAluno}</dd>
        <dt className="fw-normal text-muted">Título do TCC</dt>
        <dd>{tituloDoTcc}</dd>
        <dt className="fw-normal text-muted">Data e local</dt>
        <dd className="mb-0">
          {dataHora} · {local}
        </dd>
      </dl>

      <h6 className="mb-2">PDF avaliado</h6>
      <div className="d-flex align-items-center justify-content-between gap-3 border rounded p-3 mb-4">
        <span className="text-truncate">
          <i className="bi bi-file-earmark-pdf text-danger me-2"></i>
          {nomeDoArquivo}
        </span>
        <Button
          variant="outline-secondary"
          size="sm"
          disabled
          title="O JSON Server guarda apenas os metadados, sem o arquivo"
        >
          Abrir
        </Button>
      </div>

      <h6 className="mb-2">Composição da banca</h6>
      <ul className="list-group list-group-flush">
        {membros.map((membro) => (
          <li key={membro.id} className="list-group-item d-flex justify-content-between px-0">
            <span>{membro.nome}</span>
            <span className="text-muted">{membro.papel}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
