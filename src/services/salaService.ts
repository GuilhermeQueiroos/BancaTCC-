import type { Sala, NovaSala } from '../models/Sala';
import { request } from './api';

export const salaService = {
  listar: () => request<Sala[]>('/salas'),

  buscarPorId: (id: number) => request<Sala>(`/salas/${id}`),

  criar: (dados: NovaSala) =>
    request<Sala>('/salas', { method: 'POST', body: JSON.stringify(dados) }),

  atualizar: (id: number, dados: Partial<Sala>) =>
    request<Sala>(`/salas/${id}`, { method: 'PATCH', body: JSON.stringify(dados) }),

  excluir: (id: number) => request<void>(`/salas/${id}`, { method: 'DELETE' }),
};
