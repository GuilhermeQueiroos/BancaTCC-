export type PapelMembroBanca = 'PRESIDENTE' | 'AVALIADOR' | 'SUPLENTE';

export type StatusConvite = 'PENDENTE' | 'ACEITO' | 'RECUSADO';

export interface MembroBanca {
  id: number;
  bancaId: number;
  professorId: number;
  papel: PapelMembroBanca;
  statusConvite: StatusConvite;
  respondidoEm?: string;
}

export type NovoMembroBanca = Omit<MembroBanca, 'id'>;

export const rotuloPapelMembroBanca: Record<PapelMembroBanca, string> = {
  PRESIDENTE: 'presidente',
  AVALIADOR: 'avaliador',
  SUPLENTE: 'suplente',
};
