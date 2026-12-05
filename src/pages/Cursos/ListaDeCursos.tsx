import Button from '../../components/Button';
import Card from '../../components/Card';
import Table, { type Column } from '../../components/Table';
import type { Curso } from '../../models/Curso';

interface ListaDeCursosProps {
  cursos: Curso[];
  ocupado: boolean;
  onEditar: (curso: Curso) => void;
  onExcluir: (curso: Curso) => void;
}

const colunas: Column<Curso>[] = [
  { header: 'Nome', render: (curso) => curso.nome },
  { header: 'Código', render: (curso) => curso.codigo },
];

export default function ListaDeCursos({
  cursos,
  ocupado,
  onEditar,
  onExcluir,
}: ListaDeCursosProps) {
  return (
    <Card title="Cursos cadastrados">
      <Table
        columns={colunas}
        data={cursos}
        rowKey={(curso) => curso.id}
        emptyMessage="Nenhum curso cadastrado."
        renderActions={(curso) => (
          <div className="d-flex gap-2">
            <Button
              variant="outline-primary"
              size="sm"
              disabled={ocupado}
              onClick={() => onEditar(curso)}
            >
              Editar
            </Button>
            <Button
              variant="outline-danger"
              size="sm"
              disabled={ocupado}
              onClick={() => onExcluir(curso)}
            >
              Excluir
            </Button>
          </div>
        )}
      />
    </Card>
  );
}
