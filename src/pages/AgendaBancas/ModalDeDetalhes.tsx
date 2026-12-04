import Badge from '../../components/Badge';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import {
  bancaEmAberto,
  rotuloModalidadeBanca,
  rotuloStatusBanca,
  varianteStatusBanca,
} from '../../models/Banca';
import { formatarData, formatarDataHora } from '../../models/Datas';
import { formatarNota } from '../../models/Avaliacao';
import { rotuloPapelMembroBanca, type StatusConvite } from '../../models/MembroBanca';
import { rotuloStatusTcc } from '../../models/Tcc';
import type { LinhaDaAgenda } from './TabelaDeBancas';

interface ModalDeDetalhesProps {
  linha: LinhaDaAgenda | null;
  onCancelarBanca: () => void;
  onClose: () => void;
}

const rotuloConvite: Record<StatusConvite, string> = {
  PENDENTE: 'Convite pendente',
  ACEITO: 'Convite aceito',
  RECUSADO: 'Convite recusado',
};

const varianteConvite: Record<StatusConvite, 'warning' | 'success' | 'danger'> = {
  PENDENTE: 'warning',
  ACEITO: 'success',
  RECUSADO: 'danger',
};

export default function ModalDeDetalhes({ linha, onCancelarBanca, onClose }: ModalDeDetalhesProps) {
  return (
    <Modal
      show={linha !== null}
      title="Detalhes da banca"
      onClose={onClose}
      footer={
        linha && (
          <>
            {bancaEmAberto(linha.banca) && (
              <Button variant="outline-danger" onClick={onCancelarBanca}>
                Cancelar banca
              </Button>
            )}
            <Button variant="outline-secondary" onClick={onClose}>
              Fechar
            </Button>
          </>
        )
      }
    >
      {linha && (
        <>
          <dl className="mb-3">
            <dt className="fw-normal text-muted">Aluno</dt>
            <dd>{linha.nomeAluno}</dd>
            <dt className="fw-normal text-muted">Título do TCC</dt>
            <dd>{linha.tcc.titulo}</dd>
            <dt className="fw-normal text-muted">Data e hora</dt>
            <dd>
              {formatarDataHora(linha.banca.dataHoraInicio)} · {linha.banca.duracaoMinutos} minutos
            </dd>
            <dt className="fw-normal text-muted">Modalidade e local</dt>
            <dd>
              {rotuloModalidadeBanca[linha.banca.modalidade]} · {linha.local}
            </dd>
            <dt className="fw-normal text-muted">Situação</dt>
            <dd className="mb-0 d-flex flex-wrap gap-2">
              <Badge variant={varianteStatusBanca[linha.banca.status]}>
                {rotuloStatusBanca[linha.banca.status]}
              </Badge>
              {linha.emConflito && <Badge variant="danger">Conflito de sala</Badge>}
              {linha.banca.notaFinal !== undefined && (
                <Badge variant="success">
                  Nota final {formatarNota(linha.banca.notaFinal)} ·{' '}
                  {rotuloStatusTcc[linha.tcc.status]}
                </Badge>
              )}
              {linha.banca.prazoCorrecoes && (
                <Badge variant="warning">
                  Correções até {formatarData(linha.banca.prazoCorrecoes)}
                </Badge>
              )}
            </dd>
          </dl>

          <h6>Membros</h6>
          <ul className="list-group list-group-flush">
            {linha.membros.map((membro) => (
              <li
                key={membro.id}
                className="list-group-item d-flex justify-content-between align-items-center px-0"
              >
                <span>
                  {membro.nome}
                  <small className="text-muted ms-2">{rotuloPapelMembroBanca[membro.papel]}</small>
                </span>
                <Badge variant={varianteConvite[membro.statusConvite]}>
                  {rotuloConvite[membro.statusConvite]}
                </Badge>
              </li>
            ))}
          </ul>
        </>
      )}
    </Modal>
  );
}
