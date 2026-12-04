import Badge from '../../components/Badge';
import Button from '../../components/Button';
import Card from '../../components/Card';
import Table, { type Column } from '../../components/Table';
import {
  bancaEmAberto,
  rotuloStatusBanca,
  varianteStatusBanca,
  type Banca,
} from '../../models/Banca';
import { formatarDataHora } from '../../models/Datas';
import type { PapelMembroBanca, StatusConvite } from '../../models/MembroBanca';
import type { Tcc } from '../../models/Tcc';

export interface MembroDaLinha {
  id: number;
  usuarioId: number;
  professorId: number;
  nome: string;
  papel: PapelMembroBanca;
  statusConvite: StatusConvite;
}

export interface LinhaDaAgenda {
  banca: Banca;
  tcc: Tcc;
  usuarioIdDoAluno: number;
  nomeAluno: string;
  local: string;
  membros: MembroDaLinha[];
  emConflito: boolean;
}

interface TabelaDeBancasProps {
  linhas: LinhaDaAgenda[];
  ocupado: boolean;
  onConfirmar: (linha: LinhaDaAgenda) => void;
  onReagendar: (linha: LinhaDaAgenda) => void;
  onDetalhes: (linha: LinhaDaAgenda) => void;
}

const colunas: Column<LinhaDaAgenda>[] = [
  { header: 'Data e hora', render: (linha) => formatarDataHora(linha.banca.dataHoraInicio) },
  { header: 'Aluno', render: (linha) => linha.nomeAluno },
  {
    header: 'Título',
    render: (linha) => (
      <span className="d-inline-block text-truncate" style={{ maxWidth: 220 }}>
        {linha.tcc.titulo}
      </span>
    ),
  },
  { header: 'Sala', render: (linha) => linha.local },
  {
    header: 'Membros',
    render: (linha) => (
      <small className="text-muted">
        {linha.membros
          .filter((membro) => membro.papel !== 'SUPLENTE')
          .map((membro) => membro.nome)
          .join(', ')}
      </small>
    ),
  },
  {
    header: 'Status',
    render: (linha) => (
      <div className="d-flex flex-column align-items-start gap-1">
        <Badge variant={varianteStatusBanca[linha.banca.status]}>
          {rotuloStatusBanca[linha.banca.status]}
        </Badge>
        {linha.emConflito && <Badge variant="danger">Conflito de sala</Badge>}
      </div>
    ),
  },
];

export default function TabelaDeBancas({
  linhas,
  ocupado,
  onConfirmar,
  onReagendar,
  onDetalhes,
}: TabelaDeBancasProps) {
  return (
    <Card>
      <Table
        columns={colunas}
        data={linhas}
        rowKey={(linha) => linha.banca.id}
        rowClassName={(linha) => (linha.emConflito ? 'table-danger' : '')}
        emptyMessage="Nenhuma banca encontrada."
        renderActions={(linha) => (
          <div className="d-flex gap-2">
            {linha.banca.status === 'SOLICITADA' && (
              <Button
                variant="success"
                size="sm"
                disabled={ocupado}
                onClick={() => onConfirmar(linha)}
              >
                Confirmar
              </Button>
            )}
            {bancaEmAberto(linha.banca) && (
              <Button
                variant="outline-primary"
                size="sm"
                disabled={ocupado}
                onClick={() => onReagendar(linha)}
              >
                Reagendar
              </Button>
            )}
            <Button
              variant="outline-secondary"
              size="sm"
              disabled={ocupado}
              onClick={() => onDetalhes(linha)}
            >
              Detalhes
            </Button>
          </div>
        )}
      />
    </Card>
  );
}
