import Card from '../../components/Card';
import type { EtapaTcc, SituacaoEtapa } from '../../models/Tcc';

interface EtapasDoTccProps {
  etapas: EtapaTcc[];
}

const estiloDoCirculo: Record<SituacaoEtapa, string> = {
  CONCLUIDA: 'bg-success text-white',
  ATUAL: 'etapa-atual bg-primary text-white border border-4 border-primary-subtle',
  PENDENTE: 'bg-light text-secondary border',
};

export default function EtapasDoTcc({ etapas }: EtapasDoTccProps) {
  return (
    <Card title="Andamento do TCC">
      <div className="d-flex">
        {etapas.map((etapa, indice) => (
          <div key={etapa.titulo} className="flex-fill text-center">
            <div className="d-flex align-items-center">
              <div
                className={`flex-fill border-top border-2 ${indice === 0 ? 'invisible' : ''}`}
              ></div>
              <div
                className={`rounded-circle d-flex align-items-center justify-content-center fw-bold ${estiloDoCirculo[etapa.situacao]}`}
                style={{ width: 44, height: 44 }}
              >
                {etapa.situacao === 'CONCLUIDA' ? <i className="bi bi-check-lg"></i> : indice + 1}
              </div>
              <div
                className={`flex-fill border-top border-2 ${indice === etapas.length - 1 ? 'invisible' : ''}`}
              ></div>
            </div>
            <div
              className={`mt-2 small px-1 ${etapa.situacao === 'ATUAL' ? 'fw-bold text-primary' : 'text-muted'}`}
            >
              {etapa.titulo}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
