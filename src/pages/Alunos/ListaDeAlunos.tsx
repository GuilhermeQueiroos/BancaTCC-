import Button from '../../components/Button';
import Card from '../../components/Card';
import Table, { type Column } from '../../components/Table';
import type { AlunoComUsuario } from '../../models/Aluno';

interface ListaDeAlunosProps {
  alunos: AlunoComUsuario[];
  ocupado: boolean;
  onEditar: (aluno: AlunoComUsuario) => void;
  onExcluir: (aluno: AlunoComUsuario) => void;
}

const colunas: Column<AlunoComUsuario>[] = [
  { header: 'Nome', render: (aluno) => aluno.usuario.nome },
  { header: 'E-mail', render: (aluno) => aluno.usuario.email },
  { header: 'Matrícula', render: (aluno) => aluno.matricula },
  { header: 'Curso', render: (aluno) => aluno.curso.nome },
];

export default function ListaDeAlunos({
  alunos,
  ocupado,
  onEditar,
  onExcluir,
}: ListaDeAlunosProps) {
  return (
    <Card title="Alunos cadastrados">
      <Table
        columns={colunas}
        data={alunos}
        rowKey={(aluno) => aluno.id}
        emptyMessage="Nenhum aluno cadastrado."
        renderActions={(aluno) => (
          <div className="d-flex gap-2">
            <Button
              variant="outline-primary"
              size="sm"
              disabled={ocupado}
              onClick={() => onEditar(aluno)}
            >
              Editar
            </Button>
            <Button
              variant="outline-danger"
              size="sm"
              disabled={ocupado}
              onClick={() => onExcluir(aluno)}
            >
              Excluir
            </Button>
          </div>
        )}
      />
    </Card>
  );
}
