import Badge from '../../components/Badge';
import Button from '../../components/Button';
import Card from '../../components/Card';
import Table, { type Column } from '../../components/Table';
import { rotuloTitulacaoProfessor, type ProfessorComUsuario } from '../../models/Professor';

interface ListaDeProfessoresProps {
  professores: ProfessorComUsuario[];
  ocupado: boolean;
  onEditar: (professor: ProfessorComUsuario) => void;
  onExcluir: (professor: ProfessorComUsuario) => void;
}

const colunas: Column<ProfessorComUsuario>[] = [
  { header: 'Nome', render: (professor) => professor.usuario.nome },
  { header: 'E-mail', render: (professor) => professor.usuario.email },
  { header: 'SIAPE', render: (professor) => professor.siape },
  { header: 'Titulação', render: (professor) => rotuloTitulacaoProfessor[professor.titulacao] },
  { header: 'Área de atuação', render: (professor) => professor.areaAtuacao },
  {
    header: 'Vínculo',
    render: (professor) =>
      professor.externo ? (
        <Badge variant="warning">Externo · {professor.instituicaoOrigem}</Badge>
      ) : (
        <Badge variant="primary">Interno</Badge>
      ),
  },
];

export default function ListaDeProfessores({
  professores,
  ocupado,
  onEditar,
  onExcluir,
}: ListaDeProfessoresProps) {
  return (
    <Card title="Professores cadastrados">
      <Table
        columns={colunas}
        data={professores}
        rowKey={(professor) => professor.id}
        emptyMessage="Nenhum professor cadastrado."
        renderActions={(professor) => (
          <div className="d-flex gap-2">
            <Button
              variant="outline-primary"
              size="sm"
              disabled={ocupado}
              onClick={() => onEditar(professor)}
            >
              Editar
            </Button>
            <Button
              variant="outline-danger"
              size="sm"
              disabled={ocupado}
              onClick={() => onExcluir(professor)}
            >
              Excluir
            </Button>
          </div>
        )}
      />
    </Card>
  );
}
