import type { VarianteCor } from '../models/Tcc';

export interface Indicador {
  rotulo: string;
  valor: number;
  icone: string;
  cor: VarianteCor;
}

interface IndicadoresProps {
  itens: Indicador[];
}

export default function Indicadores({ itens }: IndicadoresProps) {
  return (
    <div className="row g-3">
      {itens.map((item) => (
        <div key={item.rotulo} className="col-6 col-lg-3">
          <div className="card shadow-sm h-100">
            <div className="card-body d-flex align-items-center gap-3">
              <span
                className={`rounded-circle bg-${item.cor}-subtle text-${item.cor} d-flex align-items-center justify-content-center flex-shrink-0`}
                style={{ width: 48, height: 48 }}
              >
                <i className={`bi ${item.icone} fs-5`}></i>
              </span>
              <div>
                <div className="fs-3 fw-bold lh-1">{item.valor}</div>
                <small className="text-muted">{item.rotulo}</small>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
