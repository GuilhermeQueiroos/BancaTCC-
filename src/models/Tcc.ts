export type StatusTcc =
  | 'EM_ANDAMENTO'
  | 'APTO_BANCA'
  | 'AGENDADO'
  | 'APROVADO'
  | 'APROVADO_COM_RESSALVAS'
  | 'REPROVADO'
  | 'CONCLUIDO';

export type VarianteCor =
  'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'info' | 'light' | 'dark';

export interface Tcc {
  id: number;
  alunoId: number;
  orientadorId: number;
  coorientadorId?: number;
  periodoId: number;
  titulo: string;
  resumo: string;
  palavrasChave: string;
  status: StatusTcc;
  criadoEm: string;
}

export type NovoTcc = Omit<Tcc, 'id'>;

export const rotuloStatusTcc: Record<StatusTcc, string> = {
  EM_ANDAMENTO: 'Em andamento',
  APTO_BANCA: 'Apto para banca',
  AGENDADO: 'Banca agendada',
  APROVADO: 'Aprovado',
  APROVADO_COM_RESSALVAS: 'Aprovado com ressalvas',
  REPROVADO: 'Reprovado',
  CONCLUIDO: 'Concluído',
};

export const varianteStatusTcc: Record<StatusTcc, VarianteCor> = {
  EM_ANDAMENTO: 'secondary',
  APTO_BANCA: 'primary',
  AGENDADO: 'warning',
  APROVADO: 'success',
  APROVADO_COM_RESSALVAS: 'warning',
  REPROVADO: 'danger',
  CONCLUIDO: 'success',
};

const ordemStatusTcc: Record<StatusTcc, number> = {
  EM_ANDAMENTO: 0,
  APTO_BANCA: 1,
  AGENDADO: 2,
  APROVADO: 3,
  APROVADO_COM_RESSALVAS: 3,
  REPROVADO: 3,
  CONCLUIDO: 4,
};

export type SituacaoEtapa = 'CONCLUIDA' | 'ATUAL' | 'PENDENTE';

export interface EtapaTcc {
  titulo: string;
  situacao: SituacaoEtapa;
}

const titulosEtapas = [
  'TCC cadastrado',
  'PDF pré-banca aprovado',
  'Solicitar banca',
  'Defesa',
  'Versão final',
];

export const montarEtapas = (status: StatusTcc): EtapaTcc[] => {
  const nivel = ordemStatusTcc[status];
  let atualDefinida = false;

  return titulosEtapas.map((titulo, indice): EtapaTcc => {
    if (nivel >= indice) {
      return { titulo, situacao: 'CONCLUIDA' };
    }

    if (!atualDefinida) {
      atualDefinida = true;
      return { titulo, situacao: 'ATUAL' };
    }

    return { titulo, situacao: 'PENDENTE' };
  });
};
