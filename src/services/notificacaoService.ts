import type { Notificacao, NovaNotificacao } from '../models/Notificacao';
import { request } from './api';

export const notificacaoService = {
  listar: () => request<Notificacao[]>('/notificacoes'),

  buscarPorId: (id: number) => request<Notificacao>(`/notificacoes/${id}`),

  criar: (dados: NovaNotificacao) =>
    request<Notificacao>('/notificacoes', { method: 'POST', body: JSON.stringify(dados) }),

  atualizar: (id: number, dados: Partial<Notificacao>) =>
    request<Notificacao>(`/notificacoes/${id}`, { method: 'PATCH', body: JSON.stringify(dados) }),

  excluir: (id: number) => request<void>(`/notificacoes/${id}`, { method: 'DELETE' }),

  listarPorUsuario: (usuarioId: number) =>
    request<Notificacao[]>(`/notificacoes?usuarioId=${usuarioId}&_sort=enviadaEm&_order=desc`),

  listarRecentes: (usuarioId: number, limite: number) =>
    request<Notificacao[]>(
      `/notificacoes?usuarioId=${usuarioId}&_sort=enviadaEm&_order=desc&_limit=${limite}`,
    ),

  contarNaoLidas: async (usuarioId: number): Promise<number> => {
    const naoLidas = await request<Notificacao[]>(
      `/notificacoes?usuarioId=${usuarioId}&lida=false`,
    );
    return naoLidas.length;
  },
};
