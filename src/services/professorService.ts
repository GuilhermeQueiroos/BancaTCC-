import type { Professor, NovoProfessor, ProfessorComUsuario } from '../models/Professor';
import { request } from './api';

export const professorService = {
  listar: () => request<Professor[]>('/professores'),

  buscarPorId: (id: number) => request<Professor>(`/professores/${id}`),

  criar: (dados: NovoProfessor) =>
    request<Professor>('/professores', { method: 'POST', body: JSON.stringify(dados) }),

  atualizar: (id: number, dados: Partial<Professor>) =>
    request<Professor>(`/professores/${id}`, { method: 'PATCH', body: JSON.stringify(dados) }),

  excluir: (id: number) => request<void>(`/professores/${id}`, { method: 'DELETE' }),

  buscarPorUsuario: async (usuarioId: number): Promise<Professor | null> => {
    const professores = await request<Professor[]>(`/professores?usuarioId=${usuarioId}`);
    return professores.at(0) ?? null;
  },

  listarComUsuario: () => request<ProfessorComUsuario[]>('/professores?_expand=usuario'),

  buscarComUsuario: (id: number) =>
    request<ProfessorComUsuario>(`/professores/${id}?_expand=usuario`),
};
