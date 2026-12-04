import Badge from '../../components/Badge';
import Card from '../../components/Card';
import type { PrazoPeriodo } from '../../models/PeriodoLetivo';

interface CartaoDePrazoProps {
  prazo: PrazoPeriodo;
}

export default function CartaoDePrazo({ prazo }: CartaoDePrazoProps) {
  return (
    <Card>
      <p className="text-muted small mb-1">{prazo.titulo}</p>
      <p className="h5 mb-3">{prazo.descricao}</p>
      <Badge variant={prazo.variante}>{prazo.situacao}</Badge>
    </Card>
  );
}
