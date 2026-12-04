import type { MembroBanca, NovoMembroBanca } from '../models/MembroBanca';
import { request } from './api';

export const membroBancaService = {
  listar: () => request<MembroBanca[]>('/membrosBanca'),

  buscarPorId: (id: number) => request<MembroBanca>(`/membrosBanca/${id}`),

  criar: (dados: NovoMembroBanca) =>
    request<MembroBanca>('/membrosBanca', { method: 'POST', body: JSON.stringify(dados) }),

  atualizar: (id: number, dados: Partial<MembroBanca>) =>
    request<MembroBanca>(`/membrosBanca/${id}`, { method: 'PATCH', body: JSON.stringify(dados) }),

  excluir: (id: number) => request<void>(`/membrosBanca/${id}`, { method: 'DELETE' }),
};
