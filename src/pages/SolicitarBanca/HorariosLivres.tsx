import Badge from '../../components/Badge';
import Button from '../../components/Button';
import Card from '../../components/Card';
import { horasDaGrade, type CelulaHorario } from '../../models/Banca';
import { formatarDiaDaSemana, paraChaveDeData } from '../../models/Datas';

interface HorariosLivresProps {
  dias: Date[];
  celulas: CelulaHorario[];
  selecionado: string;
  mensagem: string;
  erro?: string;
  onSelecionar: (inicio: string) => void;
}

const chaveDaCelula = (dia: string, hora: string): string => `${dia}|${hora}`;

export default function HorariosLivres({
  dias,
  celulas,
  selecionado,
  mensagem,
  erro,
  onSelecionar,
}: HorariosLivresProps) {
  const celulasPorChave = new Map(
    celulas.map((celula) => [chaveDaCelula(celula.dia, celula.hora), celula]),
  );

  return (
    <Card title="2. Horários livres em comum">
      {mensagem ? (
        <p className="text-muted mb-0">{mensagem}</p>
      ) : (
        <>
          <div className="d-flex flex-wrap gap-2 mb-3 small">
            <Badge variant="success">Livre</Badge>
            <Badge variant="danger">Conflito</Badge>
            <Badge variant="light">Indisponível</Badge>
          </div>

          <div className="table-responsive">
            <table className="table table-bordered text-center align-middle mb-0">
              <thead>
                <tr>
                  <th scope="col">Horário</th>
                  {dias.map((dia) => (
                    <th key={paraChaveDeData(dia)} scope="col" className="text-capitalize">
                      {formatarDiaDaSemana(dia)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {horasDaGrade.map((hora) => (
                  <tr key={hora}>
                    <th scope="row">{hora}</th>
                    {dias.map((dia) => {
                      const chaveDoDia = paraChaveDeData(dia);
                      const celula = celulasPorChave.get(chaveDaCelula(chaveDoDia, hora));

                      if (!celula) {
                        return <td key={chaveDoDia}></td>;
                      }

                      if (celula.situacao === 'LIVRE') {
                        const escolhida = celula.inicio === selecionado;

                        return (
                          <td key={chaveDoDia}>
                            <Button
                              size="sm"
                              variant={escolhida ? 'success' : 'outline-success'}
                              aria-pressed={escolhida}
                              onClick={() => onSelecionar(celula.inicio)}
                            >
                              {escolhida ? <i className="bi bi-check-lg"></i> : 'Livre'}
                            </Button>
                          </td>
                        );
                      }

                      if (celula.situacao === 'CONFLITO') {
                        return (
                          <td key={chaveDoDia} className="table-danger" title={celula.motivo}>
                            <i className="bi bi-exclamation-triangle text-danger"></i>
                          </td>
                        );
                      }

                      return (
                        <td
                          key={chaveDoDia}
                          className="text-muted bg-body-tertiary"
                          title={celula.motivo}
                        >
                          —
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
      {erro && <div className="text-danger small mt-2">{erro}</div>}
    </Card>
  );
}
