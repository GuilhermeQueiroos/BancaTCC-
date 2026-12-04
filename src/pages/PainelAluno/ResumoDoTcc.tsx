import Badge from '../../components/Badge';
import Card from '../../components/Card';
import { rotuloStatusTcc, varianteStatusTcc, type StatusTcc } from '../../models/Tcc';

interface ResumoDoTccProps {
  titulo: string;
  nomeOrientador: string;
  status: StatusTcc;
}

export default function ResumoDoTcc({ titulo, nomeOrientador, status }: ResumoDoTccProps) {
  return (
    <Card title="Meu TCC">
      <div className="d-flex justify-content-between align-items-start flex-wrap gap-3">
        <div>
          <h5 className="mb-1">{titulo}</h5>
          <p className="text-muted mb-0">Orientador: {nomeOrientador}</p>
        </div>
        <Badge variant={varianteStatusTcc[status]}>{rotuloStatusTcc[status]}</Badge>
      </div>
    </Card>
  );
}
