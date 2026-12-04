import type { VarianteCor } from './Tcc';

export type TipoNotificacao =
  'CONVITE' | 'AGENDAMENTO' | 'LEMBRETE' | 'ENVIO_ARQUIVO' | 'RESULTADO';

export interface Notificacao {
  id: number;
  usuarioId: number;
  bancaId?: number;
  tipo: TipoNotificacao;
  mensagem: string;
  lida: boolean;
  enviadaEm: string;
}

export type NovaNotificacao = Omit<Notificacao, 'id'>;

export const rotuloTipoNotificacao: Record<TipoNotificacao, string> = {
  CONVITE: 'Convite',
  AGENDAMENTO: 'Agendamento',
  LEMBRETE: 'Lembrete',
  ENVIO_ARQUIVO: 'Arquivo',
  RESULTADO: 'Resultado',
};

export const varianteTipoNotificacao: Record<TipoNotificacao, VarianteCor> = {
  CONVITE: 'primary',
  AGENDAMENTO: 'info',
  LEMBRETE: 'warning',
  ENVIO_ARQUIVO: 'secondary',
  RESULTADO: 'success',
};
