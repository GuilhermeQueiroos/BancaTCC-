import Badge from '../../components/Badge';
import Card from '../../components/Card';
import { formatarNota } from '../../models/Avaliacao';
import {
  rotuloModalidadeBanca,
  rotuloStatusBanca,
  varianteStatusBanca,
  type Banca,
} from '../../models/Banca';
import { formatarData, formatarDataHora } from '../../models/Datas';
import { rotuloStatusTcc, varianteStatusTcc } from '../../models/Tcc';

interface ResumoDaBancaProps {
  banca: Banca;
  local: string;
}

export default function ResumoDaBanca({ banca, local }: ResumoDaBancaProps) {
  return (
    <Card title="Minha banca">
      <div className="d-flex justify-content-between align-items-start flex-wrap gap-3">
        <div>
          <h5 className="mb-1">{formatarDataHora(banca.dataHoraInicio)}</h5>
          <p className="text-muted mb-0">
            {rotuloModalidadeBanca[banca.modalidade]} · {local} · {banca.duracaoMinutos} minutos
          </p>
        </div>
        <Badge variant={varianteStatusBanca[banca.status]}>{rotuloStatusBanca[banca.status]}</Badge>
      </div>

      {banca.notaFinal !== undefined && banca.resultado && (
        <div className="border-top mt-4 pt-4 d-flex flex-wrap align-items-center gap-4">
          <div>
            <div className="text-muted small">Nota final</div>
            <div className="fs-2 fw-bold lh-1">{formatarNota(banca.notaFinal)}</div>
          </div>
          <div>
            <div className="text-muted small mb-1">Resultado</div>
            <Badge variant={varianteStatusTcc[banca.resultado]}>
              {rotuloStatusTcc[banca.resultado]}
            </Badge>
          </div>
          {banca.prazoCorrecoes && (
            <div>
              <div className="text-muted small mb-1">Correções até</div>
              <Badge variant="warning">{formatarData(banca.prazoCorrecoes)}</Badge>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}
