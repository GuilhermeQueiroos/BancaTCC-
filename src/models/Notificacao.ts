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

export const formatarDataHora = (texto: string): string =>
  new Date(texto).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
