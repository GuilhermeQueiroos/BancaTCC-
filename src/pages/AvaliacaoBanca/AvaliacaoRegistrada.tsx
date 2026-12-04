import Alert from '../../components/Alert';
import Card from '../../components/Card';
import { formatarDataHora } from '../../models/Datas';
import { formatarNota, type Avaliacao } from '../../models/Avaliacao';

interface AvaliacaoRegistradaProps {
  avaliacao: Avaliacao;
}

export default function AvaliacaoRegistrada({ avaliacao }: AvaliacaoRegistradaProps) {
  return (
    <Card title="Sua avaliação">
      <Alert variant="success">
        Avaliação registrada em {formatarDataHora(avaliacao.registradaEm)}. Ela não pode mais ser
        alterada.
      </Alert>
      <dl className="mb-0">
        <dt className="fw-normal text-muted">Nota atribuída</dt>
        <dd className="fs-3 fw-bold">{formatarNota(avaliacao.nota)} / 10,0</dd>
        <dt className="fw-normal text-muted">Parecer</dt>
        <dd className="mb-0">{avaliacao.parecer}</dd>
      </dl>
    </Card>
  );
}
