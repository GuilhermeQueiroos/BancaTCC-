import Button from '../../components/Button';
import Card from '../../components/Card';
import Table, { type Column } from '../../components/Table';
import { formatarData } from '../../models/Datas';
import type { DisponibilidadeProfessor } from '../../models/DisponibilidadeProfessor';

interface ListaDeDisponibilidadesProps {
  disponibilidades: DisponibilidadeProfessor[];
  ocupado: boolean;
  onEditar: (disponibilidade: DisponibilidadeProfessor) => void;
  onExcluir: (disponibilidade: DisponibilidadeProfessor) => void;
}

const hora = (texto: string): string => texto.slice(11, 16);

const colunas: Column<DisponibilidadeProfessor>[] = [
  { header: 'Data', render: (disponibilidade) => formatarData(disponibilidade.inicio) },
  { header: 'Início', render: (disponibilidade) => hora(disponibilidade.inicio) },
  { header: 'Término', render: (disponibilidade) => hora(disponibilidade.fim) },
];

export default function ListaDeDisponibilidades({
  disponibilidades,
  ocupado,
  onEditar,
  onExcluir,
}: ListaDeDisponibilidadesProps) {
  return (
    <Card title="Meus horários disponíveis">
      <Table
        columns={colunas}
        data={disponibilidades}
        rowKey={(disponibilidade) => disponibilidade.id}
        emptyMessage="Você ainda não informou nenhuma disponibilidade."
        renderActions={(disponibilidade) => (
          <div className="d-flex gap-2">
            <Button
              variant="outline-primary"
              size="sm"
              disabled={ocupado}
              onClick={() => onEditar(disponibilidade)}
            >
              Editar
            </Button>
            <Button
              variant="outline-danger"
              size="sm"
              disabled={ocupado}
              onClick={() => onExcluir(disponibilidade)}
            >
              Excluir
            </Button>
          </div>
        )}
      />
    </Card>
  );
}
