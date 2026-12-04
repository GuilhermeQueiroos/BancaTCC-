interface ContadoresDaAgendaProps {
  solicitadas: number;
  confirmadas: number;
  realizadas: number;
  conflitos: number;
}

interface Contador {
  rotulo: string;
  valor: number;
  icone: string;
  cor: string;
}

export default function ContadoresDaAgenda({
  solicitadas,
  confirmadas,
  realizadas,
  conflitos,
}: ContadoresDaAgendaProps) {
  const contadores: Contador[] = [
    { rotulo: 'Solicitadas', valor: solicitadas, icone: 'bi-hourglass-split', cor: 'warning' },
    { rotulo: 'Confirmadas', valor: confirmadas, icone: 'bi-calendar-check', cor: 'primary' },
    { rotulo: 'Realizadas', valor: realizadas, icone: 'bi-patch-check', cor: 'success' },
    { rotulo: 'Conflitos', valor: conflitos, icone: 'bi-exclamation-triangle', cor: 'danger' },
  ];

  return (
    <div className="row g-3">
      {contadores.map((contador) => (
        <div key={contador.rotulo} className="col-6 col-lg-3">
          <div className="card shadow-sm h-100">
            <div className="card-body d-flex align-items-center gap-3">
              <span
                className={`rounded-circle bg-${contador.cor}-subtle text-${contador.cor} d-flex align-items-center justify-content-center flex-shrink-0`}
                style={{ width: 48, height: 48 }}
              >
                <i className={`bi ${contador.icone} fs-5`}></i>
              </span>
              <div>
                <div className="fs-3 fw-bold lh-1">{contador.valor}</div>
                <small className="text-muted">{contador.rotulo}</small>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
