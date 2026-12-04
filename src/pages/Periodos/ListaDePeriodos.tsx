import Button from '../../components/Button';
import Card from '../../components/Card';
import Table, { type Column } from '../../components/Table';
import { formatarData } from '../../models/Datas';
import type { PeriodoLetivo } from '../../models/PeriodoLetivo';

interface ListaDePeriodosProps {
  periodos: PeriodoLetivo[];
  ocupado: boolean;
  onEditar: (periodo: PeriodoLetivo) => void;
  onExcluir: (periodo: PeriodoLetivo) => void;
}

const colunas: Column<PeriodoLetivo>[] = [
  { header: 'Período', render: (periodo) => periodo.descricao },
  {
    header: 'Agendamento',
    render: (periodo) =>
      `${formatarData(periodo.inicioAgendamento)} a ${formatarData(periodo.fimAgendamento)}`,
  },
  { header: 'PDF pré-banca', render: (periodo) => formatarData(periodo.prazoEnvioPreBanca) },
  { header: 'Versão final', render: (periodo) => formatarData(periodo.prazoEnvioVersaoFinal) },
];

export default function ListaDePeriodos({
  periodos,
  ocupado,
  onEditar,
  onExcluir,
}: ListaDePeriodosProps) {
  return (
    <Card title="Períodos cadastrados">
      <Table
        columns={colunas}
        data={periodos}
        rowKey={(periodo) => periodo.id}
        emptyMessage="Nenhum período letivo cadastrado."
        renderActions={(periodo) => (
          <div className="d-flex gap-2">
            <Button
              variant="outline-primary"
              size="sm"
              disabled={ocupado}
              onClick={() => onEditar(periodo)}
            >
              Editar
            </Button>
            <Button
              variant="outline-danger"
              size="sm"
              disabled={ocupado}
              onClick={() => onExcluir(periodo)}
            >
              Excluir
            </Button>
          </div>
        )}
      />
    </Card>
  );
}
