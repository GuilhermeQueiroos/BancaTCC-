import type { Tcc, NovoTcc } from '../models/Tcc';
import { request } from './api';

export const tccService = {
  listar: () => request<Tcc[]>('/tccs'),

  buscarPorId: (id: number) => request<Tcc>(`/tccs/${id}`),

  criar: (dados: NovoTcc) => request<Tcc>('/tccs', { method: 'POST', body: JSON.stringify(dados) }),

  atualizar: (id: number, dados: Partial<Tcc>) =>
    request<Tcc>(`/tccs/${id}`, { method: 'PATCH', body: JSON.stringify(dados) }),

  excluir: (id: number) => request<void>(`/tccs/${id}`, { method: 'DELETE' }),

  listarPorOrientador: (professorId: number) => request<Tcc[]>(`/tccs?orientadorId=${professorId}`),

  buscarPorAluno: async (alunoId: number): Promise<Tcc | null> => {
    const tccs = await request<Tcc[]>(`/tccs?alunoId=${alunoId}`);
    return tccs.at(0) ?? null;
  },
};
