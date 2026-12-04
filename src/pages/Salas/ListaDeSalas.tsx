import Badge from '../../components/Badge';
import Button from '../../components/Button';
import Card from '../../components/Card';
import Table, { type Column } from '../../components/Table';
import type { Sala } from '../../models/Sala';

interface ListaDeSalasProps {
  salas: Sala[];
  ocupado: boolean;
  onEditar: (sala: Sala) => void;
  onExcluir: (sala: Sala) => void;
}

const colunas: Column<Sala>[] = [
  { header: 'Nome', render: (sala) => sala.nome },
  { header: 'Bloco', render: (sala) => sala.bloco },
  { header: 'Capacidade', render: (sala) => `${sala.capacidade} lugares` },
  {
    header: 'Projetor',
    render: (sala) => (
      <Badge variant={sala.possuiProjetor ? 'success' : 'secondary'}>
        {sala.possuiProjetor ? 'Sim' : 'Não'}
      </Badge>
    ),
  },
];

export default function ListaDeSalas({ salas, ocupado, onEditar, onExcluir }: ListaDeSalasProps) {
  return (
    <Card title="Salas cadastradas">
      <Table
        columns={colunas}
        data={salas}
        rowKey={(sala) => sala.id}
        emptyMessage="Nenhuma sala cadastrada."
        renderActions={(sala) => (
          <div className="d-flex gap-2">
            <Button
              variant="outline-primary"
              size="sm"
              disabled={ocupado}
              onClick={() => onEditar(sala)}
            >
              Editar
            </Button>
            <Button
              variant="outline-danger"
              size="sm"
              disabled={ocupado}
              onClick={() => onExcluir(sala)}
            >
              Excluir
            </Button>
          </div>
        )}
      />
    </Card>
  );
}
