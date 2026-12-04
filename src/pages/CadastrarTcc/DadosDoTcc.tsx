import Badge from '../../components/Badge';
import Button from '../../components/Button';
import Card from '../../components/Card';
import { rotuloStatusTcc, varianteStatusTcc, type Tcc } from '../../models/Tcc';

interface DadosDoTccProps {
  tcc: Tcc;
  nomeOrientador: string;
  nomeCoorientador: string;
  editavel: boolean;
  onEditar: () => void;
}

export default function DadosDoTcc({
  tcc,
  nomeOrientador,
  nomeCoorientador,
  editavel,
  onEditar,
}: DadosDoTccProps) {
  return (
    <Card title="Dados do TCC">
      <div className="d-flex justify-content-between align-items-start flex-wrap gap-3 mb-3">
        <h5 className="mb-0">{tcc.titulo}</h5>
        <Badge variant={varianteStatusTcc[tcc.status]}>{rotuloStatusTcc[tcc.status]}</Badge>
      </div>

      <dl className="row mb-4">
        <dt className="col-sm-3">Resumo</dt>
        <dd className="col-sm-9">{tcc.resumo}</dd>
        <dt className="col-sm-3">Palavras-chave</dt>
        <dd className="col-sm-9">{tcc.palavrasChave}</dd>
        <dt className="col-sm-3">Orientador</dt>
        <dd className="col-sm-9">{nomeOrientador}</dd>
        <dt className="col-sm-3">Coorientador</dt>
        <dd className="col-sm-9 mb-0">{nomeCoorientador || 'Sem coorientador'}</dd>
      </dl>

      {editavel ? (
        <Button variant="outline-primary" onClick={onEditar}>
          Editar dados
        </Button>
      ) : (
        <p className="text-muted small mb-0">
          Os dados do TCC não podem mais ser alterados depois que o PDF é aprovado.
        </p>
      )}
    </Card>
  );
}
