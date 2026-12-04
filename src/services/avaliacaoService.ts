import type { Avaliacao, NovaAvaliacao } from '../models/Avaliacao';
import { request } from './api';

export const avaliacaoService = {
  listar: () => request<Avaliacao[]>('/avaliacoes'),

  buscarPorId: (id: number) => request<Avaliacao>(`/avaliacoes/${id}`),

  criar: (dados: NovaAvaliacao) =>
    request<Avaliacao>('/avaliacoes', { method: 'POST', body: JSON.stringify(dados) }),

  atualizar: (id: number, dados: Partial<Avaliacao>) =>
    request<Avaliacao>(`/avaliacoes/${id}`, { method: 'PATCH', body: JSON.stringify(dados) }),

  excluir: (id: number) => request<void>(`/avaliacoes/${id}`, { method: 'DELETE' }),
};
