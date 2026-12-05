import Table, { type Column } from '../../components/Table';
import { formatarNota } from '../../models/Avaliacao';
import { formatarData, formatarDataHora } from '../../models/Datas';
import type { ResultadoBanca } from '../../models/Banca';
import { rotuloStatusTcc } from '../../models/Tcc';

export interface MembroDaAta {
  id: number;
  nome: string;
  papel: string;
  nota: number | null;
  parecer: string;
}

export interface DadosDaAta {
  nomeAluno: string;
  matricula: string;
  curso: string;
  titulo: string;
  orientador: string;
  dataHora: string;
  local: string;
  membros: MembroDaAta[];
  notaFinal: number;
  resultado: ResultadoBanca;
  prazoCorrecoes?: string;
}

const colunas: Column<MembroDaAta>[] = [
  { header: 'Membro', render: (membro) => membro.nome },
  { header: 'Papel', render: (membro) => <span className="text-capitalize">{membro.papel}</span> },
  {
    header: 'Nota',
    render: (membro) => (membro.nota === null ? '—' : formatarNota(membro.nota)),
  },
];

interface DocumentoDaAtaProps {
  dados: DadosDaAta;
}

export default function DocumentoDaAta({ dados }: DocumentoDaAtaProps) {
  return (
    <article className="card shadow-sm">
      <div className="card-body p-5">
        <header className="text-center mb-4">
          <h3 className="mb-1">Ata da banca de TCC</h3>
          <p className="text-muted mb-0">Trabalho de Conclusão de Curso</p>
        </header>

        <p className="mb-4">
          Aos {formatarDataHora(dados.dataHora)}, em {dados.local}, reuniu-se a banca examinadora
          para avaliar o trabalho de conclusão de curso de <strong>{dados.nomeAluno}</strong>,
          matrícula {dados.matricula}, do curso de {dados.curso}, intitulado{' '}
          <strong>{dados.titulo}</strong>, sob orientação de {dados.orientador}.
        </p>

        <h6>Banca examinadora</h6>
        <div className="mb-4">
          <Table columns={colunas} data={dados.membros} rowKey={(membro) => membro.id} />
        </div>

        <h6>Pareceres</h6>
        <div className="mb-4">
          {dados.membros
            .filter((membro) => membro.nota !== null)
            .map((membro) => (
              <p key={membro.id} className="mb-2">
                <strong>{membro.nome}:</strong> {membro.parecer}
              </p>
            ))}
        </div>

        <div className="border rounded p-3 mb-5 d-flex flex-wrap gap-4">
          <div>
            <div className="text-muted small">Nota final</div>
            <div className="fs-3 fw-bold lh-1">{formatarNota(dados.notaFinal)}</div>
          </div>
          <div>
            <div className="text-muted small">Resultado</div>
            <div className="fs-5 fw-semibold">{rotuloStatusTcc[dados.resultado]}</div>
          </div>
          {dados.prazoCorrecoes && (
            <div>
              <div className="text-muted small">Prazo para correções</div>
              <div className="fs-5 fw-semibold">{formatarData(dados.prazoCorrecoes)}</div>
            </div>
          )}
        </div>

        <div className="row g-4 text-center">
          {dados.membros
            .filter((membro) => membro.nota !== null)
            .map((membro) => (
              <div key={membro.id} className="col-6">
                <div className="border-top border-dark pt-2 mt-4">
                  {membro.nome}
                  <div className="text-muted small text-capitalize">{membro.papel}</div>
                </div>
              </div>
            ))}
        </div>
      </div>
    </article>
  );
}
