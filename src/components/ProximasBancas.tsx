import { formatarDataHora } from '../models/Datas';
import Card from './Card';

export interface ItemProximaBanca {
  id: number;
  titulo: string;
  detalhe: string;
  dataHora: string;
}

interface ProximasBancasProps {
  itens: ItemProximaBanca[];
  textoVazio: string;
}

export default function ProximasBancas({ itens, textoVazio }: ProximasBancasProps) {
  return (
    <Card title="Próximas bancas">
      {itens.length === 0 ? (
        <p className="text-muted mb-0">{textoVazio}</p>
      ) : (
        <ul className="list-group list-group-flush">
          {itens.map((item) => (
            <li key={item.id} className="list-group-item px-0 d-flex gap-3 align-items-center">
              <span
                className="rounded-circle bg-primary-subtle text-primary d-flex align-items-center justify-content-center flex-shrink-0"
                style={{ width: 40, height: 40 }}
              >
                <i className="bi bi-calendar-event"></i>
              </span>
              <div>
                <div className="fw-semibold">{item.titulo}</div>
                <small className="text-muted">
                  {formatarDataHora(item.dataHora)} · {item.detalhe}
                </small>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
