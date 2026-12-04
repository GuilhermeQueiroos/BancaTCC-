import Badge from '../../components/Badge';
import Card from '../../components/Card';
import Table, { type Column } from '../../components/Table';
import { rotuloStatusTcc, varianteStatusTcc, type Tcc } from '../../models/Tcc';

export interface Orientando {
  tcc: Tcc;
  usuarioId: number;
  nomeAluno: string;
  matricula: string;
}

interface ListaDeOrientandosProps {
  orientandos: Orientando[];
}

const colunas: Column<Orientando>[] = [
  { header: 'Aluno', render: (orientando) => orientando.nomeAluno },
  { header: 'Matrícula', render: (orientando) => orientando.matricula },
  { header: 'Título do TCC', render: (orientando) => orientando.tcc.titulo },
  {
    header: 'Situação',
    render: (orientando) => (
      <Badge variant={varianteStatusTcc[orientando.tcc.status]}>
        {rotuloStatusTcc[orientando.tcc.status]}
      </Badge>
    ),
  },
];

export default function ListaDeOrientandos({ orientandos }: ListaDeOrientandosProps) {
  return (
    <Card title="Meus orientandos">
      <Table
        columns={colunas}
        data={orientandos}
        rowKey={(orientando) => orientando.tcc.id}
        emptyMessage="Você ainda não orienta nenhum TCC."
      />
    </Card>
  );
}
