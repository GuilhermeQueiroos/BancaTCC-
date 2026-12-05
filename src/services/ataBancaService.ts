import type { AtaBanca, NovaAtaBanca } from '../models/AtaBanca';
import { request } from './api';

export const ataBancaService = {
  listar: () => request<AtaBanca[]>('/atas'),

  buscarPorId: (id: number) => request<AtaBanca>(`/atas/${id}`),

  criar: (dados: NovaAtaBanca) =>
    request<AtaBanca>('/atas', { method: 'POST', body: JSON.stringify(dados) }),

  atualizar: (id: number, dados: Partial<AtaBanca>) =>
    request<AtaBanca>(`/atas/${id}`, { method: 'PATCH', body: JSON.stringify(dados) }),

  excluir: (id: number) => request<void>(`/atas/${id}`, { method: 'DELETE' }),

  buscarPorBanca: async (bancaId: number): Promise<AtaBanca | null> => {
    const atas = await request<AtaBanca[]>(`/atas?bancaId=${bancaId}`);
    return atas.at(0) ?? null;
  },
};
