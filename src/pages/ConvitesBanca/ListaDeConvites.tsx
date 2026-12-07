import Button from '../../components/Button';
import Card from '../../components/Card';
import Table, { type Column } from '../../components/Table';
import { formatarDataHora } from '../../models/Datas';

export interface ConviteDaBanca {
  membroId: number;
  bancaId: number;
  nomeAluno: string;
  tituloDoTcc: string;
  dataHora: string;
  local: string;
  papel: string;
}

interface ListaDeConvitesProps {
  convites: ConviteDaBanca[];
  ocupado: boolean;
  onAceitar: (convite: ConviteDaBanca) => void;
  onRecusar: (convite: ConviteDaBanca) => void;
}

const colunas: Column<ConviteDaBanca>[] = [
  { header: 'Aluno', render: (convite) => convite.nomeAluno },
  { header: 'Título do TCC', render: (convite) => convite.tituloDoTcc },
  { header: 'Data e hora', render: (convite) => formatarDataHora(convite.dataHora) },
  { header: 'Local', render: (convite) => convite.local },
  {
    header: 'Papel',
    render: (convite) => <span className="text-capitalize">{convite.papel}</span>,
  },
];

export default function ListaDeConvites({
  convites,
  ocupado,
  onAceitar,
  onRecusar,
}: ListaDeConvitesProps) {
  return (
    <Card title="Convites pendentes">
      <Table
        columns={colunas}
        data={convites}
        rowKey={(convite) => convite.membroId}
        emptyMessage="Você não tem convites pendentes."
        renderActions={(convite) => (
          <div className="d-flex gap-2">
            <Button
              variant="success"
              size="sm"
              disabled={ocupado}
              onClick={() => onAceitar(convite)}
            >
              Aceitar
            </Button>
            <Button
              variant="outline-danger"
              size="sm"
              disabled={ocupado}
              onClick={() => onRecusar(convite)}
            >
              Recusar
            </Button>
          </div>
        )}
      />
    </Card>
  );
}
